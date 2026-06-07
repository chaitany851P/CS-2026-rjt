import React, { useEffect, useRef } from "react";
import { User, Bot, Sparkles, Terminal, CreditCard, Star, Users, BarChart3, ChevronRight } from "lucide-react";
import { Message } from "@/hooks/useGenerate";

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  onSelectTemplate?: (prompt: string) => void;
}

interface TemplateItem {
  title: string;
  desc: string;
  prompt: string;
  icon: React.ReactNode;
  borderClass: string;
  glowClass: string;
  iconBgClass: string;
  hoverTitleClass: string;
}

interface MessageBubbleProps {
  message: Message;
  isLoading: boolean;
  isLast: boolean;
  renderMessageContent: (content: string) => React.ReactNode;
}

// Memoized message bubble component for high rendering performance during token streaming
const MessageBubble = React.memo(function MessageBubble({
  message,
  isLoading,
  isLast,
  renderMessageContent,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 max-w-[85%] ${
        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
      }`}
    >
      {/* Avatar Icon */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border select-none shadow-sm ${
          isUser
            ? "bg-slate-850 border-slate-750 text-slate-300"
            : "bg-indigo-600/10 border-indigo-550/20 text-indigo-400"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message Bubble with Glassmorphism / Gradient theme */}
      <div
        className={`flex flex-col gap-1 rounded-2xl px-4 py-3 shadow-md ${
          isUser
            ? "bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-tr-none border border-indigo-500/20"
            : "bg-slate-900/50 backdrop-blur-xl border border-slate-800/80 rounded-tl-none"
        }`}
      >
        {isUser ? (
          <p className="text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
            {message.content}
          </p>
        ) : (
          <div className="space-y-1">
            {renderMessageContent(message.content)}
            {!message.content && isLoading && isLast && (
              <div className="flex items-center gap-1.5 py-1 text-indigo-400">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
              </div>
            )}
            {isLoading && isLast && message.content && (
              <span className="inline-block w-1.5 h-3.5 ml-1 bg-indigo-550 animate-pulse align-middle" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Skip re-render if the message content, loading status, and active position are unchanged
  return (
    prevProps.message.content === nextProps.message.content &&
    prevProps.isLoading === nextProps.isLoading &&
    prevProps.isLast === nextProps.isLast
  );
});

export default function ChatPanel({ messages, isLoading, onSelectTemplate }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const templates: TemplateItem[] = [
    {
      title: "Pricing Panel",
      desc: "3 plans with hover glow effects",
      prompt: "A premium dark mode pricing card grid with three plans (Starter, Pro, Enterprise), checkmark feature lists, and dynamic hover glow effects.",
      icon: <CreditCard className="w-4 h-4 text-indigo-400 animate-pulse" />,
      borderClass: "hover:border-indigo-500/30",
      glowClass: "hover:shadow-[0_0_25px_rgba(99,102,241,0.08)]",
      iconBgClass: "bg-indigo-500/10 border-indigo-550/20",
      hoverTitleClass: "group-hover:text-indigo-400"
    },
    {
      title: "Feedback Form",
      desc: "Rating stars & category pills",
      prompt: "An interactive user feedback card with 5 star ratings, a textarea, category select pills, and a success confirmation state.",
      icon: <Star className="w-4 h-4 text-amber-400 animate-pulse" />,
      borderClass: "hover:border-amber-500/30",
      glowClass: "hover:shadow-[0_0_25px_rgba(245,158,11,0.08)]",
      iconBgClass: "bg-amber-500/10 border-amber-550/20",
      hoverTitleClass: "group-hover:text-amber-400"
    },
    {
      title: "Profile Card",
      desc: "Designer card with stats & socials",
      prompt: "A profile card for a designer featuring an avatar with an online status indicator, follow button, stats (posts, followers), and social link badges.",
      icon: <Users className="w-4 h-4 text-emerald-400 animate-pulse" />,
      borderClass: "hover:border-emerald-500/30",
      glowClass: "hover:shadow-[0_0_25px_rgba(16,185,129,0.08)]",
      iconBgClass: "bg-emerald-500/10 border-emerald-550/20",
      hoverTitleClass: "group-hover:text-emerald-400"
    },
    {
      title: "Analytics Dashboard",
      desc: "Dashboard widgets with indicators",
      prompt: "A sleek analytics summary dashboard widget showing metrics (users, revenue, bounce rate) with trend indicators (up/down green/red arrows) and clean hover highlights.",
      icon: <BarChart3 className="w-4 h-4 text-sky-400 animate-pulse" />,
      borderClass: "hover:border-sky-500/30",
      glowClass: "hover:shadow-[0_0_25px_rgba(14,165,233,0.08)]",
      iconBgClass: "bg-sky-500/10 border-sky-550/20",
      hoverTitleClass: "group-hover:text-sky-400"
    }
  ];

  // Helper to render assistant message cleanly, replacing code blocks with a clean UI badge
  const renderMessageContent = React.useCallback((content: string) => {
    if (!content) return null;

    const parts = content.split(/(```[a-zA-Z]*[\s\S]*?```)/g);

    return parts.map((part, index) => {
      const isCodeBlock = part.startsWith("```");
      
      if (isCodeBlock) {
        return (
          <div key={index} className="my-3 p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-900/30 flex items-center gap-3 text-indigo-300 text-xs shadow-inner backdrop-blur-sm">
            <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block text-slate-200">Component Code Rendered</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Check the preview canvas on the right for live interaction.</span>
            </div>
          </div>
        );
      }

      return (
        <p key={index} className="text-sm text-slate-350 leading-relaxed whitespace-pre-wrap">
          {part}
        </p>
      );
    });
  }, []);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col justify-center px-4 py-8 overflow-y-auto scrollbar-none select-none">
        <div className="text-center mb-8 shrink-0">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-3.5 mx-auto text-indigo-400 shadow-md">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-sm font-bold text-slate-200 tracking-wide uppercase">Start a Builder Session</h2>
          <p className="text-xs text-slate-450 mt-1.5 max-w-[280px] mx-auto leading-relaxed">
            Describe the React interface component you want to build, or start immediately with a preset template:
          </p>
        </div>

        {/* Templates bento grid */}
        <div className="grid grid-cols-1 gap-3.5 max-w-sm mx-auto w-full">
          {templates.map((tmpl) => (
            <button
              key={tmpl.title}
              onClick={() => onSelectTemplate?.(tmpl.prompt)}
              disabled={isLoading}
              className={`flex items-center gap-3.5 p-3.5 text-left bg-slate-900/30 hover:bg-slate-900/70 border border-slate-800/80 rounded-xl transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] disabled:pointer-events-none group cursor-pointer shadow-sm ${tmpl.borderClass} ${tmpl.glowClass}`}
            >
              <div className={`p-2.5 rounded-xl border shrink-0 transition-colors duration-300 ${tmpl.iconBgClass}`}>
                {tmpl.icon}
              </div>
              <div className="flex-1 min-w-0">
                <span className={`font-bold text-xs text-slate-250 block transition-colors duration-300 ${tmpl.hoverTitleClass}`}>
                  {tmpl.title}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1 leading-normal font-medium">
                  {tmpl.desc}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 scrollbar-thin select-text">
      {messages.map((message, i) => {
        const isLast = i === messages.length - 1;

        return (
          <MessageBubble
            key={message.id}
            message={message}
            isLoading={isLoading}
            isLast={isLast}
            renderMessageContent={renderMessageContent}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
