import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PREAMBLE, extractComponentCode } from "@/lib/prompts";
import { SSESender } from "@/lib/sse";

export const runtime = "nodejs";
export const maxDuration = 120; // 2 minutes max duration in Next.js

const MAX_HISTORY_TURNS = 10; // Cap conversation turns to prevent context/token bloat
const MAX_PROMPT_CHARS = 4000; // Protect against huge payloads
const REQUEST_TIMEOUT_MS = 90000; // 90 seconds timeout for Groq API call

export async function POST(req: NextRequest) {
  try {
    // 1. Enforce payload safety checks
    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    // Guard: Prevent abnormally large conversation histories
    if (messages.length > 50) {
      return NextResponse.json(
        { error: "Conversation history limit exceeded" },
        { status: 400 }
      );
    }

    // Guard: Validate prompt character limits on individual inputs
    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage && lastUserMessage.content && lastUserMessage.content.length > MAX_PROMPT_CHARS) {
      return NextResponse.json(
        { error: `Prompt length exceeds maximum of ${MAX_PROMPT_CHARS} characters` },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === "gsk_your_groq_key_here") {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    // Prepare TransformStream for Server-Sent Events
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const sse = new SSESender(writer);

    // 2. Setup combined abort controller for timeout and client-disconnect propagation
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.warn("Groq request timed out on the server side");
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    // If client aborts, propagate immediately to our controller
    req.signal.addEventListener("abort", () => {
      console.log("Client connection disconnected, aborting Groq request");
      controller.abort();
    });

    // Run the streaming call in the background
    (async () => {
      try {
        // Send a dummy agent session start event to client for UI compatibility
        await sse.send("agent", { agentId: "groq-session" });

        // 3. Slice conversation history to last N messages for context scalability
        const slicedHistory = messages.slice(-MAX_HISTORY_TURNS);

        // Build messages payload for Groq
        const groqMessages = [
          { role: "system", content: SYSTEM_PREAMBLE },
          ...slicedHistory.map((m: any) => ({
            role: m.role,
            content: m.content,
          })),
        ];

        // Call Groq API with combined abort signal
        const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: groqMessages,
            stream: true,
            temperature: 0.2,
          }),
          signal: controller.signal, // Aborts immediately if client disconnects or times out
        });

        if (!groqResponse.ok) {
          const errorText = await groqResponse.text();
          throw new Error(`Groq API returned ${groqResponse.status}: ${errorText || groqResponse.statusText}`);
        }

        const reader = groqResponse.body?.getReader();
        if (!reader) {
          throw new Error("Failed to get reader from Groq response body");
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let accumulatedText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // Keep incomplete line in buffer

          for (const line of lines) {
            const cleanedLine = line.trim();
            if (!cleanedLine) continue;
            if (cleanedLine === "data: [DONE]") continue;

            if (cleanedLine.startsWith("data: ")) {
              try {
                const jsonStr = cleanedLine.slice(6);
                const data = JSON.parse(jsonStr);
                const content = data.choices?.[0]?.delta?.content;
                if (content) {
                  accumulatedText += content;
                  // Stream text delta back to client
                  await sse.send("delta", { text: content });
                }
              } catch (err) {
                console.error("Error parsing Groq chunk JSON:", err, cleanedLine);
              }
            }
          }
        }

        // Extract TSX/JSX code block from the final output
        const code = extractComponentCode(accumulatedText);

        if (code) {
          await sse.send("code", { code });
        }

        await sse.send("done", { status: "finished" });
      } catch (err: any) {
        if (err.name === "AbortError") {
          console.log("Fetch call to Groq was successfully aborted");
        } else {
          console.error("Error during Groq streaming:", err);
          await sse.send("error", { 
            message: err.message || "An error occurred during generation.",
            retryable: true 
          });
        }
      } finally {
        clearTimeout(timeoutId);
        await sse.close();
      }
    })();

    // Return the readable stream immediately as event-stream
    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });

  } catch (error: any) {
    console.error("Error in generate API route:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
