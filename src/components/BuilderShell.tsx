"use client";

import React, { useState } from "react";
import { Sparkles, Trash2, ShieldAlert, Cpu } from "lucide-react";
import { useGenerate } from "@/hooks/useGenerate";
import ChatPanel from "./ChatPanel";
import ChatInput from "./ChatInput";
import PreviewPanel from "./PreviewPanel";
import SetupBanner from "./SetupBanner";

export default function BuilderShell() {
  const {
    messages,
    agentId,
    generatedCode,
    isLoading,
    error,
    hasConfigError,
    generateComponent,
    clearSession,
  } = useGenerate();

  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");

  return (
    <div className="relative min-h-screen w-full bg-[#030014] text-slate-100 flex flex-col overflow-hidden">
      {/* Abstract Glowing Aura Orbs for Immersive Dark Mode */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[130px] pointer-events-none" />
      <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-screen w-full max-w-7xl mx-auto px-4 md:px-6 py-5 z-10 min-h-0">
        
        {/* Top Header Bar */}
        <header className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5 shrink-0">
          <div className="flex items-center gap-3.5">
            {/* Logo container with gradient border and glow */}
            <div className="relative w-10 h-10 rounded-xl bg-slate-900 border border-slate-800/60 flex items-center justify-center text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.15)] group overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <Sparkles className="w-5.5 h-5.5 relative z-10 animate-pulse text-indigo-400 group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-slate-150 font-extrabold text-base tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                  Component Builder
                </h1>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 font-semibold text-indigo-300 select-none">
                  v1.2
                </span>
              </div>
              <p className="text-[10px] text-slate-450 font-medium tracking-wide mt-0.5">Next.js 16 + Tailwind v4 + Groq Streaming</p>
            </div>
          </div>

          {/* Session Indicator and Reset Action */}
          <div className="flex items-center gap-3">
            {agentId && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/60 border border-slate-850/80 text-[10px] text-slate-400 shadow-inner">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="font-mono tracking-wider font-semibold">Active Session</span>
              </div>
            )}
            {messages.length > 0 && (
              <button
                onClick={clearSession}
                disabled={isLoading}
                aria-label="Reset builder session"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-800 hover:border-red-500/30 bg-slate-950 hover:bg-red-950/20 text-slate-400 hover:text-red-300 text-xs font-semibold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] disabled:opacity-45 disabled:pointer-events-none cursor-pointer shadow-md hover:shadow-red-500/5 hover:-translate-y-0.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        {hasConfigError ? (
          <div className="flex-1 flex items-center justify-center p-4">
            <SetupBanner />
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-5 items-stretch">
            {/* Left Panel: Chat and Inputs with glassmorphism */}
            <div className="w-full md:w-[380px] lg:w-[420px] flex flex-col h-full bg-slate-900/25 border border-slate-800/60 rounded-2xl shadow-xl overflow-hidden shrink-0 backdrop-blur-md">
              {/* Panel Header */}
              <div className="px-4 py-3 border-b border-slate-850/80 bg-slate-950/30 flex items-center justify-between">
                <span className="text-slate-300 font-bold text-xs tracking-wider uppercase">Builder Chat</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase">Live Mode</span>
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                </div>
              </div>

              {/* Chat Message History */}
              <ChatPanel 
                messages={messages} 
                isLoading={isLoading} 
                onSelectTemplate={generateComponent}
              />

              {/* In-chat Error Message Display */}
              {error && (
                <div className="mx-4 mb-2 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-2.5 text-xs text-red-400 shadow-md">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                  <div>
                    <span className="font-bold block text-red-300">Generation Error</span>
                    <span className="leading-relaxed text-red-400/90">{error}</span>
                  </div>
                </div>
              )}

              {/* Textarea Input Container */}
              <div className="p-4 border-t border-slate-850/85 bg-slate-950/20 shrink-0">
                <ChatInput onGenerate={generateComponent} isLoading={isLoading} />
              </div>
            </div>

            {/* Right Panel: Code and live previews with glassmorphism */}
            <div className="flex-1 h-full min-w-0 flex flex-col bg-slate-900/25 border border-slate-800/60 rounded-2xl p-4 shadow-xl overflow-hidden backdrop-blur-md">
              <PreviewPanel
                code={generatedCode}
                viewMode={viewMode}
                setViewMode={setViewMode}
                isLoading={isLoading}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
