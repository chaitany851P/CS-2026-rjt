import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PREAMBLE, extractComponentCode } from "@/lib/prompts";

export const runtime = "nodejs";

// Global storage for SSE session writers and cache
const globalAny = global as any;
globalAny.mcpSessions = globalAny.mcpSessions || new Map();
globalAny.lastGeneratedCode = globalAny.lastGeneratedCode || "";

// GET /api/mcp - Establishes the Server-Sent Events (SSE) connection for the MCP client
export async function GET(req: NextRequest) {
  try {
    const sessionId = Math.random().toString(36).substring(7);
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const encoder = new TextEncoder();

    // Cache the active connection writer
    globalAny.mcpSessions.set(sessionId, writer);

    // Clean up session when client disconnects
    req.signal.addEventListener("abort", () => {
      globalAny.mcpSessions.delete(sessionId);
      console.log(`MCP Session ${sessionId} disconnected`);
    });

    // Run in background to establish the endpoint
    (async () => {
      try {
        // Send initial SSE endpoint declaration event as required by MCP spec
        const endpointMsg = `event: endpoint\ndata: /api/mcp?sessionId=${sessionId}\n\n`;
        await writer.write(encoder.encode(endpointMsg));
      } catch (err) {
        console.error("Error writing initial MCP endpoint event:", err);
      }
    })();

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Error in MCP GET stream:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/mcp - Receives JSON-RPC messages from the client and streams responses back to the GET stream
export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId query parameter is required" }, { status: 400 });
    }

    const writer = globalAny.mcpSessions.get(sessionId);
    if (!writer) {
      return NextResponse.json({ error: `Session ${sessionId} not found or expired` }, { status: 404 });
    }

    const body = await req.json();
    const { jsonrpc, method, id, params } = body;

    if (jsonrpc !== "2.0") {
      return NextResponse.json({ error: "Invalid JSON-RPC version" }, { status: 400 });
    }

    // Process JSON-RPC request asynchronously and stream the result back to the client's SSE session
    (async () => {
      let result: any = null;
      let error: any = null;

      try {
        switch (method) {
          case "initialize":
            result = {
              protocolVersion: "2024-11-05",
              capabilities: {
                tools: {},
              },
              serverInfo: {
                name: "nextjs-component-builder",
                version: "1.0.0",
              },
            };
            break;

          case "tools/list":
            result = {
              tools: [
                {
                  name: "generate_component",
                  description: "Generate a premium React + Tailwind component based on a visual prompt",
                  inputSchema: {
                    type: "object",
                    properties: {
                      prompt: {
                        type: "string",
                        description: "The description of the component layout, styling, and interactions to build",
                      },
                    },
                    required: ["prompt"],
                  },
                },
                {
                  name: "get_component",
                  description: "Get the source code of the last generated React component",
                  inputSchema: {
                    type: "object",
                    properties: {},
                  },
                },
              ],
            };
            break;

          case "tools/call":
            const { name, arguments: args } = params || {};
            if (name === "generate_component") {
              const { prompt } = args || {};
              if (!prompt) {
                error = { code: -32602, message: "Missing prompt parameter" };
              } else {
                const apiKey = process.env.GROQ_API_KEY;
                if (!apiKey) {
                  error = { code: -32603, message: "GROQ_API_KEY is not configured on the server" };
                } else {
                  // Call Groq synchronously for the MCP request
                  const code = await generateComponentCode(prompt, apiKey);
                  globalAny.lastGeneratedCode = code; // Cache for UI/other retrievals
                  result = {
                    content: [
                      {
                        type: "text",
                        text: code,
                      },
                    ],
                  };
                }
              }
            } else if (name === "get_component") {
              result = {
                content: [
                  {
                    type: "text",
                    text: globalAny.lastGeneratedCode || "No component has been generated yet.",
                  },
                ],
              };
            } else {
              error = { code: -32601, message: `Tool ${name} not found` };
            }
            break;

          default:
            error = { code: -32601, message: `Method ${method} not implemented` };
            break;
        }
      } catch (err: any) {
        console.error("Error in JSON-RPC handling:", err);
        error = { code: -32603, message: err.message || "Internal server error" };
      }

      // Assemble JSON-RPC response payload
      const response: any = { jsonrpc: "2.0", id };
      if (error) {
        response.error = error;
      } else {
        response.result = result;
      }

      // Send the response back to the client over the SSE channel
      try {
        const encoder = new TextEncoder();
        const responseMsg = `event: message\ndata: ${JSON.stringify(response)}\n\n`;
        await writer.write(encoder.encode(responseMsg));
      } catch (sendErr) {
        console.error("Failed to write JSON-RPC response to SSE client:", sendErr);
      }
    })();

    // HTTP POST returns a 200 OK acceptance response immediately as per MCP SSE spec
    return new Response("Accepted", { status: 200 });
  } catch (error: any) {
    console.error("Error in MCP POST handling:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Synchronous fetch to Groq API to retrieve and parse code for the MCP tool
async function generateComponentCode(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PREAMBLE },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API returned status ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "";
  const code = extractComponentCode(text);

  if (!code) {
    throw new Error("The model failed to generate a valid TSX component code block.");
  }

  return code;
}
