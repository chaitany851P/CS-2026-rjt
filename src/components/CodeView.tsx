import React from "react";
import { Highlight, themes } from "prism-react-renderer";

interface CodeViewProps {
  code: string;
}

export default function CodeView({ code }: CodeViewProps) {
  if (!code) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
        <p>No component code found.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed scrollbar-thin">
        <Highlight theme={themes.vsDark} code={code} language="tsx">
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre style={{ ...style, backgroundColor: "transparent" }} className={`${className} outline-none`}>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })} className="table-row">
                  <span className="table-cell text-slate-600 pr-4 text-right select-none w-8">{i + 1}</span>
                  <span className="table-cell">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
