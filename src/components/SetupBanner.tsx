import React from "react";
import { AlertCircle } from "lucide-react";

export default function SetupBanner() {
  return (
    <div className="bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl p-4 flex gap-3 max-w-2xl mx-auto my-6 shadow-lg animate-pulse">
      <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      <div>
        <h3 className="font-semibold text-red-300">GROQ_API_KEY Missing</h3>
        <p className="text-sm mt-1 text-red-400/90 leading-relaxed">
          The Groq API key is missing. Please create a <code className="bg-red-950/60 px-1.5 py-0.5 rounded font-mono text-xs text-red-300">.env.local</code> file in the root of the project with:
        </p>
        <pre className="bg-slate-950/80 p-3 rounded-lg border border-red-500/10 font-mono text-xs text-slate-300 mt-2 select-all overflow-x-auto">
          GROQ_API_KEY=your_groq_api_key_here
        </pre>
        <p className="text-xs text-red-400/80 mt-2">
          Get your API key from the <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer" className="underline hover:text-red-300 transition-colors">Groq Console</a>. Once set, restart your development server.
        </p>
      </div>
    </div>
  );
}
