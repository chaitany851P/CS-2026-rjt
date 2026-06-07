import { useState, useRef, useCallback } from "react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function useGenerate() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [agentId, setAgentId] = useState<string | undefined>(undefined);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasConfigError, setHasConfigError] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const generateComponent = useCallback(async (prompt: string) => {
    // Abort active generation if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const userMessageId = Math.random().toString(36).substring(7);
    const assistantMessageId = Math.random().toString(36).substring(7);

    const newUserMessage: Message = {
      id: userMessageId,
      role: "user",
      content: prompt,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);
    setError(null);
    setHasConfigError(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, newUserMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = errorData.error || "Failed to start generation";
        
        if (response.status === 500 && (errorMsg.includes("GROQ_API_KEY") || errorMsg.includes("CURSOR_API_KEY"))) {
          setHasConfigError(true);
        }
        throw new Error(errorMsg);
      }

      if (!response.body) {
        throw new Error("No response body received from server");
      }

      // Initialize empty assistant message
      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: "assistant", content: "" },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || ""; // Keep incomplete message in the buffer

        for (const part of parts) {
          if (!part.trim()) continue;

          const lines = part.split("\n");
          let eventName = "";
          let dataStr = "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventName = line.slice(7).trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.slice(6).trim();
            }
          }

          if (dataStr) {
            try {
              const data = JSON.parse(dataStr);

              switch (eventName) {
                case "agent":
                  if (data.agentId) {
                    setAgentId(data.agentId);
                  }
                  break;

                case "delta":
                  if (data.text) {
                    setMessages((prev) =>
                      prev.map((msg) =>
                        msg.id === assistantMessageId
                          ? { ...msg, content: msg.content + data.text }
                          : msg
                      )
                    );
                  }
                  break;

                case "code":
                  if (data.code) {
                    setGeneratedCode(data.code);
                  }
                  break;

                case "error":
                  setError(data.message || "An error occurred during generation.");
                  break;

                case "done":
                  // Handle done event if needed
                  break;

                default:
                  break;
              }
            } catch (jsonErr) {
              console.error("Error parsing SSE JSON data:", jsonErr, dataStr);
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Generation aborted");
      } else {
        console.error("Generation error:", err);
        setError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [agentId]);

  const clearSession = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setMessages([]);
    setAgentId(undefined);
    setGeneratedCode(null);
    setIsLoading(false);
    setError(null);
    setHasConfigError(false);
  }, []);

  return {
    messages,
    agentId,
    generatedCode,
    isLoading,
    error,
    hasConfigError,
    generateComponent,
    clearSession,
  };
}
