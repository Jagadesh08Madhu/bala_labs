"use client";

import {
  Globe,
  Palette,
  Wind,
  Braces,
  FileCode2,
  GitBranch,
  Code2,
  Atom,
  Route,
  ShieldCheck,
  LayoutGrid,
  ClipboardList,
  Triangle,
  Terminal,
  Coffee,
  Server,
  Database,
  Leaf,
  KeyRound,
  CreditCard,
  Webhook,
  Container,
  Workflow,
  Cloud,
  Bot,
  Sparkles,
  MousePointer2,
  Wand2,
  TerminalSquare,
  Plug,
  BrainCircuit,
  Boxes,
  Network,
  Link2,
  GitFork,
} from "lucide-react";

/* ---------- EDIT YOUR CURRICULUM HERE ---------- */
const CATEGORIES = [
  {
    title: "Frontend",
    items: [
      { name: "HTML", icon: Globe },
      { name: "CSS", icon: Palette },
      { name: "Tailwind CSS", icon: Wind },
      { name: "JavaScript", icon: Braces },
      { name: "TypeScript", icon: FileCode2 },
      { name: "Git", icon: GitBranch },
      { name: "GitHub", icon: GitBranch },
      { name: "VS Code", icon: Code2 },
      { name: "React", icon: Atom },
      { name: "React Router", icon: Route },
      { name: "Zod", icon: ShieldCheck },
      { name: "shadcn/ui", icon: LayoutGrid },
      { name: "React Hook Form", icon: ClipboardList },
      { name: "Next.js", icon: Triangle },
    ],
  },
  {
    title: "Backend",
    items: [
      { name: "Python", icon: Terminal },
      { name: "Java", icon: Coffee },
      { name: "Node.js", icon: Server },
    ],
  },
  {
    title: "Database",
    items: [
      { name: "SQL", icon: Database },
      { name: "MongoDB", icon: Leaf },
    ],
  },
  {
    title: "Auth, Payments & AI",
    items: [
      { name: "JWT / Sessions", icon: KeyRound },
      { name: "Google OAuth", icon: Globe },
      { name: "Razorpay", icon: CreditCard },
      { name: "Webhooks", icon: Webhook },
    ],
  },
  {
    title: "DevOps Basics",
    items: [
      { name: "Docker", icon: Container },
      { name: "GitHub Actions", icon: Workflow },
      { name: "Vercel", icon: Triangle },
      { name: "Render / Railway", icon: Cloud },
    ],
  },
  {
    title: "AI Agents",
    wide: true,
    items: [
      { name: "Claude Code", icon: Sparkles },
      { name: "GitHub Copilot", icon: Bot },
      { name: "Cursor", icon: MousePointer2 },
      { name: "v0", icon: Wand2 },
      { name: "Codex CLI", icon: TerminalSquare },
      { name: "MCP", icon: Plug },
      { name: "LLM APIs (Gemini, OpenRouter)", icon: BrainCircuit },
      { name: "Vercel AI SDK", icon: Triangle },
      { name: "pgvector", icon: Database },
      { name: "RAG", icon: Boxes },
      { name: "LangChain", icon: Link2 },
      { name: "LangGraph", icon: GitFork },
      { name: "AI Agents", icon: Network },
    ],
  },
];
/* ------------------------------------------------ */

const ALL = CATEGORIES.flatMap((c) => c.items);
const HALF = Math.ceil(ALL.length / 2);
const ROW_1 = ALL.slice(0, HALF);
const ROW_2 = ALL.slice(HALF);

const pad = (n) => String(n).padStart(2, "0");

function Chip({ item, size = "lg" }) {
  const Icon = item.icon;
  const big = size === "lg";
  return (
    <span
      className={`font-figtree inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-primary/15 bg-white font-medium text-neutral-800 shadow-sm ${big ? "gap-3 py-2.5 pl-2.5 pr-5 text-lg" : "gap-2.5 py-1.5 pl-1.5 pr-4 text-[15px]"
        }`}
    >
      <span
        className={`flex items-center justify-center rounded-full bg-primary/10 text-primary ${big ? "h-9 w-9" : "h-7 w-7"
          }`}
      >
        <Icon
          className={big ? "h-[18px] w-[18px]" : "h-4 w-4"}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
      {item.name}
    </span>
  );
}

function MarqueeRow({ items, reverse = false, duration = 40 }) {
  return (
    <div
      className="ts-mask group overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`ts-track flex w-max gap-4 ${reverse ? "ts-reverse" : ""
          }`}
        style={{ animationDuration: `${duration}s` }}
      >
        {/* duplicated so the loop is seamless */}
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 gap-4 pr-4">
            {items.map((item) => (
              <Chip key={`${dup}-${item.name}`} item={item} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TechStack() {
  return (
    <section
      id="curriculum-tools"
      className="relative w-full isolate overflow-hidden bg-neutral-50 py-20 sm:py-24"
    >
      {/* soft red glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <style>{`
        @keyframes ts-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ts-track { animation: ts-scroll linear infinite; }
        .ts-reverse { animation-direction: reverse; }
        .ts-mask:hover .ts-track { animation-play-state: paused; }
        .ts-mask {
          -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
          mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
        }
        @media (prefers-reduced-motion: reduce) { .ts-track { animation: none; } }
      `}</style>

      {/* heading */}
      <div className="mx-auto max-w-7xl px-5 text-center sm:px-8">
        <h2 className="font-outfit text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl">
          Tools &amp; technologies you will learn
        </h2>
        <p className="font-figtree mx-auto mt-4 max-w-2xl text-base text-neutral-600 sm:text-lg">
          {ALL.length} tools across {CATEGORIES.length} areas, from your first
          HTML page to deploying a full stack app.
        </p>
      </div>

      {/* marquee rows */}
      <div className="mt-12 space-y-4">
        <MarqueeRow items={ROW_1} duration={45} />
        <MarqueeRow items={ROW_2} reverse duration={50} />
      </div>

      {/* category cards */}
      <div className="mx-auto mt-16 max-w-7xl px-5 sm:px-8 lg:mt-20">
        <ul className="grid gap-5 md:grid-cols-6">
          {CATEGORIES.map((cat, i) => {
            // Row 1: Frontend (wide) + Backend/Database share; row 2 fills the rest
            const span =
              i === 0 || cat.wide
                ? "md:col-span-6"
                : "md:col-span-3";
            return (
              <li
                key={cat.title}
                className={`${span} rounded-3xl border border-primary/10 bg-white p-6 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.15)] sm:p-8`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-outfit text-xl font-semibold text-neutral-900 sm:text-2xl">
                    {cat.title}
                  </h3>
                  <span className="font-outfit text-sm font-semibold text-primary">
                    {pad(cat.items.length)}
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {cat.items.map((item) => (
                    <Chip key={item.name} item={item} size="sm" />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
