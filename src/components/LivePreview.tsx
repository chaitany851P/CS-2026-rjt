import React, { useMemo } from "react";
import { LiveProvider, LivePreview as ReactLivePreview, LiveError } from "react-live";
import * as LucideIcons from "lucide-react";

interface LivePreviewProps {
  code: string;
  theme: "dark" | "light";
}

export default function LivePreview({ code, theme }: LivePreviewProps) {
  // Scope containing React, standard hooks, and Lucide icons
  const scope = useMemo(() => ({
    React,
    useState: React.useState,
    useEffect: React.useEffect,
    useRef: React.useRef,
    useMemo: React.useMemo,
    useCallback: React.useCallback,
    ...LucideIcons,
  }), []);

  // Pre-process code to make it compatible with react-live noInline mode
  const transformedCode = useMemo(() => {
    if (!code) return "";

    try {
      // 1. Remove ES6 import statements
      let cleaned = code.replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, "");

      // 2. Remove export default declarations but keep the component definition
      cleaned = cleaned.replace(/export\s+default\s+function\s+GeneratedComponent/g, "function GeneratedComponent");
      cleaned = cleaned.replace(/export\s+default\s+const\s+GeneratedComponent/g, "const GeneratedComponent");
      cleaned = cleaned.replace(/export\s+default\s+GeneratedComponent/g, "");

      // 3. Convert standard HTML SVG attributes to React camelCase properties to prevent DOM warnings
      cleaned = cleaned.replace(/stroke-width\s*=/gi, "strokeWidth=");
      cleaned = cleaned.replace(/stroke-linecap\s*=/gi, "strokeLinecap=");
      cleaned = cleaned.replace(/stroke-linejoin\s*=/gi, "strokeLinejoin=");
      cleaned = cleaned.replace(/fill-rule\s*=/gi, "fillRule=");
      cleaned = cleaned.replace(/clip-rule\s*=/gi, "clipRule=");

      // 3.5. Heal common JSX syntax slips (class= to className=, and auto-closing void tags)
      cleaned = cleaned.replace(/\sclass\s*=/gi, " className=");
      cleaned = cleaned.replace(/<(img|input|br|hr)([^>]*?)(?<!\/)>/gi, "<$1$2 />");

      // 3.7. Strip generic type arguments from standard hooks to avoid browser transpiler crashes
      cleaned = cleaned.replace(/useState<[^>]*>\(/gi, "useState(");
      cleaned = cleaned.replace(/useRef<[^>]*>\(/gi, "useRef(");
      cleaned = cleaned.replace(/useMemo<[^>]*>\(/gi, "useMemo(");
      cleaned = cleaned.replace(/useCallback<[^>]*>\(/gi, "useCallback(");

      // 4. Append render call at the end of the code
      cleaned += "\nrender(<GeneratedComponent />);";
      return cleaned.trim();
    } catch (err) {
      console.error("Failed to transform code for react-live:", err);
      return code;
    }
  }, [code]);

  if (!code) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
        <p>No component code found.</p>
        <p className="text-xs text-slate-500 mt-2">Generate a component to see the live preview.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden">
      {/* Dynamic injection of Tailwind v4 Browser CDN inside the component scope */}
      <link 
        rel="stylesheet" 
        href="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4" 
      />
      
      {/* Dynamic background grid switcher */}
      <div className={`flex-1 overflow-auto p-6 transition-all duration-300 ${
        theme === "dark" 
          ? "bg-[#09090b] bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" 
          : "bg-zinc-50 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_24px]"
      }`}>
        <LiveProvider code={transformedCode} scope={scope} noInline={true}>
          <div className="rounded-lg bg-transparent min-h-[300px]">
            <ReactLivePreview className="live-preview-content" />
          </div>
          <LiveError className="mt-4 p-4 bg-red-950/80 border border-red-500/20 text-red-200 font-mono text-xs rounded-lg overflow-x-auto whitespace-pre-wrap" />
        </LiveProvider>
      </div>
    </div>
  );
}
