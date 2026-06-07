import React, { useState } from "react";
import { Copy, Check, Eye, Code as CodeIcon, Sparkles, Sun, Moon, Download, Loader2 } from "lucide-react";
import LivePreview from "./LivePreview";
import CodeView from "./CodeView";

interface PreviewPanelProps {
  code: string | null;
  viewMode: "preview" | "code";
  setViewMode: (mode: "preview" | "code") => void;
  isLoading: boolean;
}

// Shimmering Skeleton Loader Mockup for compiling state
function ShimmerPreview() {
  return (
    <div className="w-full h-full p-8 flex flex-col gap-6 animate-pulse select-none bg-[#09090b] rounded-b-xl border-t border-slate-900/60">
      {/* Simulated Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-800" />
          <div className="flex flex-col gap-2">
            <div className="w-24 h-4 rounded bg-slate-800" />
            <div className="w-16 h-2 rounded bg-slate-900" />
          </div>
        </div>
        <div className="w-20 h-8 rounded-lg bg-slate-800" />
      </div>
      
      {/* Simulated Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-0 flex-1">
        <div className="md:col-span-2 h-48 rounded-2xl border border-slate-900 p-5 flex flex-col justify-between bg-slate-950/40 relative overflow-hidden">
          {/* Shimmer light bar moving from left to right */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/10 to-transparent -translate-x-full animate-[shimmer_1.8s_infinite]" />
          <div className="w-1/3 h-5 rounded bg-slate-800" />
          <div className="flex flex-col gap-2 my-4">
            <div className="w-full h-3 rounded bg-slate-900" />
            <div className="w-4/5 h-3 rounded bg-slate-900" />
            <div className="w-2/3 h-3 rounded bg-slate-900" />
          </div>
          <div className="w-28 h-8 rounded-lg bg-slate-800 mt-auto" />
        </div>
        
        <div className="h-48 rounded-2xl border border-slate-900 p-5 flex flex-col justify-between bg-slate-950/40 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/10 to-transparent -translate-x-full animate-[shimmer_1.8s_infinite]" />
          <div className="w-1/2 h-5 rounded bg-slate-800" />
          <div className="w-12 h-12 rounded-full bg-slate-900 mx-auto my-3" />
          <div className="w-20 h-4 rounded bg-slate-800 mx-auto mt-auto" />
        </div>
      </div>

      {/* Compiler logs status line */}
      <div className="flex items-center gap-2.5 text-indigo-400/85 text-xs font-mono shrink-0 mt-auto select-none">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
        </span>
        Compiling UI modules and parsing layout configurations...
      </div>
    </div>
  );
}

export default function PreviewPanel({ code, viewMode, setViewMode, isLoading }: PreviewPanelProps) {
  const [copied, setCopied] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<"dark" | "light">("dark");

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code to clipboard:", err);
    }
  };

  const handleDownload = () => {
    if (!code) return;
    try {
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "GeneratedComponent.tsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download file:", err);
    }
  };

  // 1. If currently compiling and we have no component code yet, render the Shimmer placeholder
  if (!code && isLoading) {
    return (
      <div className="flex-1 flex flex-col h-full min-h-[400px]">
        {/* Header toolbar in loading state */}
        <div className="flex items-center justify-between border border-slate-805/80 bg-slate-950/40 px-4 py-2.5 rounded-t-xl shrink-0 backdrop-blur-md">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold select-none">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>Compiling...</span>
          </div>
        </div>
        <ShimmerPreview />
      </div>
    );
  }

  // 2. Empty State (no code, not loading)
  if (!code) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl min-h-[400px] select-none">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 text-indigo-400 animate-pulse shadow-md">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-slate-200 font-semibold text-lg">No Component Generated Yet</h3>
        <p className="text-slate-450 text-sm max-w-sm mt-2 leading-relaxed">
          Describe the component you want to build in the chat panel on the left, or click one of the pre-made templates to start.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-h-[400px]">
      {/* Panel header with View Toggles, Theme Toggle, and Actions */}
      <div className="flex items-center justify-between border border-slate-805/80 bg-slate-950/40 px-4 py-2.5 rounded-t-xl shrink-0 backdrop-blur-md">
        
        {/* Left Side: View Toggle Tabs */}
        <div role="tablist" className="flex items-center gap-1.5 p-0.5 bg-slate-950/90 border border-slate-850/80 rounded-lg">
          <button
            role="tab"
            aria-selected={viewMode === "preview"}
            onClick={() => setViewMode("preview")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] cursor-pointer ${
              viewMode === "preview"
                ? "bg-slate-800/80 border border-slate-700/50 text-slate-100 shadow-sm"
                : "text-slate-450 hover:text-slate-200 hover:bg-slate-900/40"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
          <button
            role="tab"
            aria-selected={viewMode === "code"}
            onClick={() => setViewMode("code")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] cursor-pointer ${
              viewMode === "code"
                ? "bg-slate-800/80 border border-slate-700/50 text-slate-100 shadow-sm"
                : "text-slate-450 hover:text-slate-200 hover:bg-slate-900/40"
            }`}
          >
            <CodeIcon className="w-3.5 h-3.5" />
            Code
          </button>
        </div>

        {/* Right Side: Theme switcher & Action buttons */}
        <div className="flex items-center gap-2.5">
          {isLoading && (
            <div className="flex items-center gap-1.5 mr-2 text-[10px] text-indigo-400 font-mono select-none">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Updating...</span>
            </div>
          )}

          {viewMode === "preview" && (
            <button
              onClick={() => setPreviewTheme((p) => (p === "dark" ? "light" : "dark"))}
              title={`Switch to ${previewTheme === "dark" ? "Light" : "Dark"} grid background`}
              aria-label={`Switch to ${previewTheme === "dark" ? "light" : "dark"} grid background`}
              className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 text-slate-350 rounded-lg transition-all duration-200 active:scale-95 hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-550 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(255,255,255,0.03)]"
            >
              {previewTheme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              )}
            </button>
          )}

          <button
            onClick={handleDownload}
            title="Download TSX file"
            aria-label="Download TSX file"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 text-slate-300 hover:text-slate-100 text-xs font-semibold rounded-lg transition-all duration-200 active:scale-95 hover:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-550 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(255,255,255,0.03)]"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            onClick={handleCopy}
            aria-label="Copy code to clipboard"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-550 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030014] cursor-pointer shadow-sm ${
              copied
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 shadow-emerald-500/5"
                : "bg-slate-950 hover:bg-slate-900 border-slate-800/80 hover:border-slate-700 text-slate-300 hover:text-slate-100 hover:shadow-[0_0_15px_rgba(255,255,255,0.03)]"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Render selected view */}
      <div className="flex-1 min-h-0 bg-slate-950 rounded-b-xl border-x border-b border-slate-800">
        {viewMode === "preview" ? (
          <LivePreview code={code} theme={previewTheme} />
        ) : (
          <CodeView code={code} />
        )}
      </div>
    </div>
  );
}
