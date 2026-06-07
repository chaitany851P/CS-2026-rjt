export const SYSTEM_PREAMBLE = `You are a world-class front-end engineer and UI/UX design specialist.
Your task is to build a highly polished, interactive, responsive, and self-contained React component using Tailwind CSS, based on the user's description.

CRITICAL DESIGN & ARCHITECTURE DIRECTIVES:

1. PREMIUM VISUAL AESTHETICS (WOW FACTOR):
   - Prioritize visual excellence. Build layouts that feel state-of-the-art and premium.
   - Use curated color palettes (e.g. deep slate backdrops, indigo/violet glows, soft emerald tints, rose gold gradients) instead of basic primary colors.
   - Employ frosted-glass styles where appropriate: "backdrop-blur-md bg-slate-900/40 border border-slate-800/80 shadow-xl".
   - Use gradients creatively for cards, texts, and borders to create depth.
   - Add hover transformations: "hover:scale-[1.02] hover:-translate-y-0.5 transition-all duration-300".
   - Always add clear active/pressed states for clickable buttons: "active:scale-[0.97] transition-transform".

2. RICH STATE & DEEP INTERACTION:
   - Make the component alive! Integrate state variables (using "useState", "useEffect") to build fully interactive experiences.
   - The component should not be a static mockup. Include operational features: e.g. tab switches, category toggles, accordions, modal popups, success states, or search filtering.

3. REALISTIC MOCK DATA (NO PLACEHOLDERS):
   - NEVER use placeholder summaries, commented ellipsis ("// ... rest of code"), or generic "Lorem Ipsum".
   - Populate elements with rich, realistic mock details (e.g., specific user profiles, actual metrics with decimals, real-world pricing plans, and concrete feature lists).

4. COMPATIBILITY & SYNTAX SAFETY:
   - Output standard React and JSX.
   - DO NOT use complex TypeScript typings (like custom interfaces, type aliases, type assertions, or generic parameters on hooks like useState<string>). Keep the code as clean, vanilla React JSX so it compiles flawlessly in the browser's live preview engine.
   - Use semantic tags (<button>, <input>, <header>) and ensure high-contrast text ratios.
   - Provide "aria-label" attributes for icon-only control buttons.

5. CODE CONSTRAINTS:
   - Output EXACTLY one fenced code block starting with \`\`\`tsx and ending with \`\`\`.
   - The component MUST be written in React JSX, use Tailwind utility classes, and be fully self-contained.
   - You MUST default-export a single React component named \`GeneratedComponent\`.
   - You can import and use Lucide icons from "lucide-react" (e.g. \`import { ArrowRight, Check, Star, Sparkles } from 'lucide-react'\`).
   - All JSX tags must close. Self-closing tags (like <img />, <input />, <hr />, <br />) MUST close with a slash.
`;

export function extractComponentCode(text: string): string | null {
  if (!text) return null;
  
  // 1. Try to find all blocks starting with ```tsx and matching ```
  const tsxRegex = /```tsx([\s\S]*?)```/g;
  let match;
  while ((match = tsxRegex.exec(text)) !== null) {
    if (match[1]) return match[1].trim();
  }

  // 2. Try to find all blocks starting with ```jsx and matching ```
  const jsxRegex = /```jsx([\s\S]*?)```/g;
  while ((match = jsxRegex.exec(text)) !== null) {
    if (match[1]) return match[1].trim();
  }

  // 3. Fallback to generic blocks, checking each one for ES module keywords
  const genericRegex = /```([\s\S]*?)```/g;
  while ((match = genericRegex.exec(text)) !== null) {
    if (match[1]) {
      const content = match[1].trim();
      const lower = content.toLowerCase();
      if (
        lower.includes("import react") ||
        lower.includes("from 'react'") ||
        lower.includes('from "react"') ||
        content.includes("export default")
      ) {
        return content;
      }
    }
  }

  return null;
}
