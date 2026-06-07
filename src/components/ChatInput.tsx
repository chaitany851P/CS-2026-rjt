import React, { useState, KeyboardEvent, ChangeEvent } from "react";
import { Send, Loader2 } from "lucide-react";

interface ChatInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}

const MAX_CHAR_LIMIT = 4000;

export default function ChatInput({ onGenerate, isLoading }: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;
    onGenerate(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= MAX_CHAR_LIMIT) {
      setInput(text);
    }
  };

  return (
    <div className="flex flex-col gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800 shadow-inner focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500/80 transition-all">
      <div className="relative">
        <label htmlFor="chat-prompt-input" className="sr-only">
          Describe the React component you want to build
        </label>
        <textarea
          id="chat-prompt-input"
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Describe the React component you want to build (e.g., 'A modern testimonials section with 3 cards')..."
          disabled={isLoading}
          rows={3}
          className="w-full bg-transparent border-0 outline-none text-slate-100 placeholder-slate-500 text-sm resize-none pr-4 scrollbar-none"
        />
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-900">
        <div className="text-[10px] text-slate-400 select-none">
          {input.length} / {MAX_CHAR_LIMIT} characters
        </div>

        <button
          onClick={handleSubmit}
          disabled={isLoading || !input.trim()}
          aria-label="Generate component"
          className="flex items-center justify-center gap-1.5 h-10 px-4 bg-gradient-to-r from-indigo-550 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-bold text-xs rounded-lg transition-all duration-200 shadow-[0_0_15px_rgba(99,102,241,0.15)] hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-550 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-550 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              Generate
            </>
          )}
        </button>
      </div>
    </div>
  );

}
