# 🌌 Antigravity Component Sandbox & Builder

A state-of-the-art, high-performance sandbox for developing, compiling, and testing React + Tailwind components in real time. Built with Next.js 16, powered by Groq Cloud APIs, and fully compatible with the Model Context Protocol (MCP).

<div align="center">

[![Next.js 16](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Groq API](https://img.shields.io/badge/Groq_Cloud-Llama_3.3-orange?style=for-the-badge)](https://groq.com)
[![Model Context Protocol](https://img.shields.io/badge/Protocol-MCP_SSE-blue?style=for-the-badge)](https://modelcontextprotocol.org)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](file:///D:/CS/LICENSE)

</div>

---

## 📸 Architecture & Data Flow

This application acts as a dynamic visual compiler playground. When a user describes a component, the request streams through the Next.js API router directly to Groq, which returns raw JSX. The client-side sandbox heals any visual or TypeScript errors on the fly and renders it live.

```mermaid
graph TD
    A["💬 User Visual Prompt"] -->|Stream POST| B["⚡ /api/generate Route"]
    B -->|Stream Completion| C["🧠 Groq Cloud (Llama-3.3-70B)"]
    C -->|Server-Sent Events| B
    B -->|Filter & Parse JSX| D["🎨 Glassmorphic Dashboard"]
    D -->|Sucrase + JSX Healer| E["🚀 React Live Sandbox Preview"]
    D -->|MCP Tools Channel| F["🔌 IDE Agent Client (Cursor/VSCode)"]

    style A fill:#030014,stroke:#3b82f6,stroke-width:2px,color:#fff
    style B fill:#0c0a09,stroke:#8b5cf6,stroke-width:2px,color:#fff
    style C fill:#1e1b4b,stroke:#f97316,stroke-width:2px,color:#fff
    style D fill:#111827,stroke:#10b981,stroke-width:2px,color:#fff
    style E fill:#020617,stroke:#ec4899,stroke-width:2px,color:#fff
    style F fill:#0f172a,stroke:#06b6d4,stroke-width:2px,color:#fff
```

---

## 📂 Repository Structure

Below is an overview of the codebase architecture and the purpose of key modules:

```text
├── .next/                  # Built Next.js static and serverless cache files
├── public/                 # Static assets, site icons, and fonts
├── src/
│   ├── app/                # Next.js App Router endpoints & layouts
│   │   ├── api/
│   │   │   ├── generate/   # POST endpoint for streaming Llama completions
│   │   │   └── mcp/        # GET/POST endpoints exposing the MCP server
│   │   ├── globals.css     # Tailored styling rules and local fonts (bypasses Google Fonts block)
│   │   ├── layout.tsx      # Main layout (healed with suppressHydrationWarning)
│   │   └── page.tsx        # Main application dashboard page entrypoint
│   ├── components/         # Premium dashboard UI modules
│   │   ├── BuilderShell.tsx# Visual glassmorphism viewport shell and outer grid
│   │   ├── ChatInput.tsx   # Floating interactive chat controls with bounds limits
│   │   ├── ChatPanel.tsx   # Message logs, stream delta feedback, and Bento quickstarters
│   │   ├── LivePreview.tsx # Sandbox engine containing the compiler JSX healers
│   │   └── PreviewPanel.tsx# Sandbox viewport controls, code viewers, and theme adjusters
│   └── lib/                # Shared utilities
│       ├── prompts.ts      # LLM prompts, structural preambles, and code-block extractors
│       └── sse.ts          # Server-Sent Event stream transformer abstractions
├── LICENSE                 # Project MIT License
├── next.config.ts          # Cleaned build settings (zero serverless-external dependency blocks)
├── package.json            # Stripped package requirements
└── tsconfig.json           # Standard Next.js typescript configuration
```

---

## ✨ Features Highlight & Tech Specs

### 🎨 Visual & Motion Design
* **Glassmorphism Theme**: Developed on a dark background gradient (`bg-[#030014]`) featuring translucent cards, custom neon gradients, responsive layouts, and interactive hovering effects.
* **Bento Grid templates**: Pre-configured layout prompts to let users quickly instantiate beautiful components like Dashboards, Analytics Cards, Checkout Forms, and Navigation Bars.

### ⚡ Live Compilation & Syntax Healing Engine
In-browser compilation is powered by `react-live`, but augmented with a custom regex-based healer inside [LivePreview.tsx](file:///D:/CS/src/components/LivePreview.tsx) to prevent compilation failures from dynamic LLM generations:
* **Type parameter stripping**: Regular expressions strip TypeScript generic brackets (e.g. `useState<string>("...")` becomes `useState("...")`).
* **Void Tag repair**: Ensures tags like `<input>`, `<img>`, and `<br>` are correctly closed (`/>`) if the LLM output missed them.
* **Attribute Normalization**: Translates raw DOM attributes to JSX standards (e.g. `stroke-width` -> `strokeWidth`, `class` -> `className`, `stroke-linecap` -> `strokeLinecap`).

### 🔌 Model Context Protocol (MCP) SSE Server
Exposes the backend generator logic directly to local IDE agents under [src/app/api/mcp/route.ts](file:///D:/CS/src/app/api/mcp/route.ts) via SSE:
1. **GET `/api/mcp`**: Establishes Server-Sent Events communication channel and returns connection session ID.
2. **POST `/api/mcp?sessionId=...`**: Receives JSON-RPC 2.0 requests from agent clients to execute tools:
   * `generate_component`: Invokes Llama 3.3 synchronously to create and return new visual layouts.
   * `get_component`: Retrieves the latest successfully generated component cached in active session memory.

---

## 🛡️ Edge Cases & Stability Enhancements

1. **Hydration Mismatch Mitigation**:
   Added `suppressHydrationWarning` to the main HTML `<body>` inside `layout.tsx` to handle browser extension interactions and locale rendering conflicts safely.
2. **Google Fonts Sandbox Isolation**:
   Replaced external network Google Fonts calls with native sans-serif/system-ui fallback variables in `globals.css` to enable offline, air-gapped production builds.
3. **Groq Payload Safety Constraints**:
   * Capped conversational context history to the last **10 turns** inside `/api/generate` to prevent token limits.
   * Enforced a client-side text limit of **4,000 characters** per query.
   * Implemented a server-side **90-second timeout** abort signal.
   * Setup event listeners to detect client disconnects and immediately propagate abort signals to close active Groq HTTP connections.

---

## 🛠️ Quick Start

### 1. Configure the Environment
Create a `.env.local` file in the root directory:
```env
GROQ_API_KEY=your_groq_api_key_here
```

### 2. Install and Start Local Server
```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the builder.

---

## 🚀 One-Click Deployment to Vercel

This repository is optimized for Next.js 16 serverless hosting out of the box.

1. Push your repository to **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to the [Vercel Dashboard](https://vercel.com) and import the repository.
3. Under Environment Variables, add:
   * Key: `GROQ_API_KEY`
   * Value: *[Your Groq API Key]*
4. Click **Deploy**. Vercel handles all compilation, route setup, and hosting automatically.

---

## 🔌 Integrating as an MCP Server

To use this project as an MCP tool server inside Cursor or other IDEs:

Add this configuration to your IDE's global MCP settings:
```json
{
  "mcpServers": {
    "component-sandbox-server": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/inspector", "http://localhost:3000/api/mcp"]
    }
  }
}
```

---

## 📄 License

This project is licensed under the [MIT License](file:///D:/CS/LICENSE).
