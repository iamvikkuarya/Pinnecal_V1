import type { ReactNode } from "react";
import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { demo } from "@/lib/demo";
import { ridgePath, type RidgeOptions } from "@/lib/ridges";
import { SceneMotion } from "./SceneMotion";
import { RiseHeading } from "@/components/motion/RiseHeading";

/**
 * Stage 5 — The Blueprint Room (brief §5): a pinned scene where a website builds itself
 * on a drafting table — sketch → wireframe → design → code → launch — while the Dot
 * works on it. Five captions explain each phase.
 *
 * - Sketch: rough strokes. Wireframe: grey boxes, the dev address appears.
 * - Design: the comp — colour and shape blocks for every element.
 * - Code: an editor docks beside the page and each line typed makes its part of the page
 *   real (the nav, the headline, the button, the art, the cards).
 * - Launch: the address types the live domain, a load bar runs, the page goes live with
 *   its checks, and the Dot plants its flag.
 * The table: a faint blueprint grid behind, and dimension lines on the window.
 *
 * Default (mobile, reduced motion, no JS): the finished, live page and all captions.
 * Desktop + motion: blueprint.ts pins the section and scrubs the build.
 */

// TODO: confirm caption copy; durations must be the studio's real typical timings.
const PHASES = [
  { name: "Sketch", line: "Rough ideas on paper: structure, story and what matters most." },
  { name: "Wireframe", line: "Every page laid out in grey boxes, so flow is right before style." },
  { name: "Design", line: "Colour, type and motion bring the brand to life, screen by screen." },
  { name: "Code", line: "Built in modern, fast, accessible code — and tested as we go." },
  { name: "Launch", line: "Go live, measure, and keep climbing together." },
];

/** Shared page geometry for every layer (% of the window body). */
const BLOCKS = [
  { x: 6, y: 6, w: 88, h: 7, kind: "nav" },
  { x: 6, y: 22, w: 50, h: 7, kind: "title" },
  { x: 6, y: 32, w: 38, h: 7, kind: "title" },
  { x: 6, y: 44, w: 44, h: 3, kind: "text" },
  { x: 6, y: 52, w: 16, h: 6, kind: "button" },
  { x: 60, y: 22, w: 34, h: 36, kind: "image" },
  { x: 6, y: 68, w: 27, h: 24, kind: "card" },
  { x: 37, y: 68, w: 27, h: 24, kind: "card" },
  { x: 68, y: 68, w: 26, h: 24, kind: "card" },
] as const;

/** The design comp: colour and shape for each element. */
const fillClass: Record<(typeof BLOCKS)[number]["kind"], string> = {
  nav: "bg-cream",
  title: "bg-charcoal",
  text: "bg-line/50",
  button: "bg-accent",
  image: "bg-cream",
  card: "bg-cream",
};

/**
 * The code, as syntax-coloured tokens. Each line lists the blocks it makes real
 * (indexes into BLOCKS) — typing it turns that part of the comp into the real page.
 */
type Tok = [text: string, kind?: "tag" | "attr" | "str" | "punct" | "ok"];
const CODE: { toks: Tok[]; makes: number[] }[] = [
  {
    toks: [
      ["<", "punct"],
      ["Page", "tag"],
      [">", "punct"],
    ],
    makes: [],
  },
  {
    toks: [
      ["  <", "punct"],
      ["Nav ", "tag"],
      ["links", "attr"],
      ["={menu} />", "punct"],
    ],
    makes: [0],
  },
  {
    toks: [
      ["  <", "punct"],
      ["Hero ", "tag"],
      ["title", "attr"],
      ["=", "punct"],
      ['"Reach your peak"', "str"],
      [">", "punct"],
    ],
    makes: [1, 2],
  },
  {
    toks: [
      ["    <", "punct"],
      ["p", "tag"],
      [">{intro}</", "punct"],
      ["p", "tag"],
      [">", "punct"],
    ],
    makes: [3],
  },
  {
    toks: [
      ["    <", "punct"],
      ["Button", "tag"],
      [">", "punct"],
      ["Start climbing"],
      ["</", "punct"],
      ["Button", "tag"],
      [">", "punct"],
    ],
    makes: [4],
  },
  {
    toks: [
      ["  </", "punct"],
      ["Hero", "tag"],
      [">", "punct"],
    ],
    makes: [],
  },
  {
    toks: [
      ["  <", "punct"],
      ["Ridges ", "tag"],
      ["art", "attr"],
      ["=", "punct"],
      ['"dawn"', "str"],
      [" />", "punct"],
    ],
    makes: [5],
  },
  {
    toks: [
      ["  <", "punct"],
      ["Cards ", "tag"],
      ["items", "attr"],
      ["={routes} />", "punct"],
    ],
    makes: [6, 7, 8],
  },
  {
    toks: [
      ["</", "punct"],
      ["Page", "tag"],
      [">", "punct"],
    ],
    makes: [],
  },
  { toks: [[""]], makes: [] },
  { toks: [["✓ build passed", "ok"]], makes: [] },
];

const TOK_CLASS = {
  tag: "text-cream-light",
  attr: "text-[color:var(--pn-sky-day-top)] opacity-80",
  str: "text-[color:var(--pn-sky-gold-low)]",
  punct: "text-[color:var(--pn-night-text-soft)]",
  ok: "text-[color:var(--pn-sky-day-top)]",
};

const LIVE_URL = "yourpeak.com";
const CHECKS = ["Fast", "Accessible", "SEO-ready"];

/** The mini site's art: the hero's ink-wash ridges, in miniature. */
const ART: (RidgeOptions & { tone: number })[] = [
  {
    seed: 5,
    width: 300,
    height: 200,
    base: 0.62,
    peakX: 0.3,
    peakHeight: 0.28,
    spread: 0.2,
    tone: 0.12,
  },
  {
    seed: 9,
    width: 300,
    height: 200,
    base: 0.78,
    peakX: 0.66,
    peakHeight: 0.42,
    spread: 0.2,
    tone: 0.2,
  },
  {
    seed: 17,
    width: 300,
    height: 200,
    base: 0.94,
    peakX: 0.2,
    peakHeight: 0.2,
    spread: 0.3,
    tone: 0.3,
  },
];
function MiniRidges({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="none" className={className}>
      {ART.map((r) => (
        <path
          key={r.seed}
          d={ridgePath(r, 40)}
          style={{ fill: "var(--pn-charcoal)" }}
          fillOpacity={r.tone}
        />
      ))}
    </svg>
  );
}

const CARDS = ["Discover", "Design", "Launch"];

/** The real page, element by element (sizes in container-width units, so it scales). */
function realContent(kind: (typeof BLOCKS)[number]["kind"], i: number): ReactNode {
  switch (kind) {
    case "nav":
      return (
        <div className="flex h-full items-center justify-between px-[1.2cqw] text-[1.25cqw] text-ink">
          <span className="flex items-center gap-[0.6cqw] font-medium">
            <svg viewBox="0 0 20 18" className="w-[1.6cqw]">
              <path
                d="M10 2 18 16H2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </svg>
            Summit Co.
          </span>
          <span className="flex gap-[2cqw] text-ink-soft">
            <span>Work</span>
            <span>About</span>
            <span>Contact</span>
          </span>
        </div>
      );
    case "title":
      return (
        <p className="flex h-full items-center font-display text-[4.1cqw] leading-none text-ink">
          {i === 1 ? "Reach your" : <span className="font-light">peak, faster.</span>}
        </p>
      );
    case "text":
      return (
        <p className="flex h-full items-center text-[1.3cqw] whitespace-nowrap text-ink-soft">
          Websites and apps for teams who aim high.
        </p>
      );
    case "button":
      return (
        <span className="flex h-full items-center justify-center rounded-[3px] bg-accent text-[1.25cqw] font-medium text-accent-ink">
          Start climbing
        </span>
      );
    case "image":
      return (
        <div className="relative h-full overflow-hidden rounded-[3px] bg-cream">
          <MiniRidges className="absolute inset-0 h-full w-full" />
        </div>
      );
    case "card":
      return (
        <div className="flex h-full flex-col overflow-hidden rounded-[3px] border border-line/40 bg-surface">
          <MiniRidges className="h-[55%] w-full bg-cream" />
          <div className="flex flex-1 flex-col justify-center gap-[0.5cqw] px-[1cqw]">
            <span className="text-[1.25cqw] font-medium text-ink">{CARDS[i - 6]}</span>
            <span className="h-[0.35cqw] w-3/4 rounded-full bg-line/40" />
          </div>
        </div>
      );
  }
}

export function BlueprintRoom() {
  return (
    <section id="blueprint" data-scene="blueprint" data-stage="5" aria-labelledby="blueprint-title">
      <SceneMotion scene="blueprint" />
      <div
        data-bp-pin=""
        className="bp-grid flex min-h-svh items-center py-[var(--pn-section)] lg:pt-[calc(var(--pn-header-h)+2rem)] lg:pb-8"
      >
        {/* Mobile order: heading → window → captions (the Dot stays in view while it works).
            Desktop: heading + captions on the left, the window spanning both rows on the right. */}
        <Container className="bp-grid-layout grid items-center gap-x-8 gap-y-12 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:gap-y-10">
          <div className="bp-head lg:col-span-4 lg:row-start-1 lg:self-end">
            <RiseHeading
              id="blueprint-title"
              className="text-h2"
              text="Watch a website build itself."
            />
          </div>

          <BlueprintWindow />

          <div className="bp-captions lg:col-span-4 lg:row-start-2 lg:self-start">
            {/* Desktop while the room builds: a five-part progress bar, and one caption at
                a time (stacked) so the whole room fits on one screen. */}
            <div data-bp-steps="" aria-hidden className="mb-6 hidden gap-1.5">
              {PHASES.map((p) => (
                <span
                  key={p.name}
                  data-bp-step=""
                  className="h-0.5 flex-1 rounded-full bg-line/40 transition-colors duration-300 data-[on]:bg-ink motion-reduce:transition-none"
                />
              ))}
            </div>
            <ol data-bp-captions="" className="space-y-5 max-lg:pt-4">
              {PHASES.map((p, i) => (
                <li
                  key={p.name}
                  data-bp-caption=""
                  className="border-l border-ink/60 pl-5 transition-colors duration-300 data-[dim]:border-line/40 motion-reduce:transition-none data-[dim]:[&>p]:text-ink-soft"
                >
                  <p className="label text-ink-soft">
                    {String(i + 1).padStart(2, "0")} · {p.name}
                  </p>
                  <p className="mt-1.5 text-[0.9375rem]">{p.line}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    Typical: {demo?.blueprintDurations[p.name] ?? <Todo>duration</Todo>}
                  </p>
                </li>
              ))}
            </ol>
            <TransitionLink
              href="/process"
              className="link-trail mt-8 inline-block rounded-sm text-[0.9375rem] underline decoration-line underline-offset-[6px] hover:decoration-ink"
            >
              How we climb, in detail{" "}
              <span aria-hidden className="link-arrow">
                →
              </span>
            </TransitionLink>
          </div>
        </Container>
      </div>
    </section>
  );
}

function BlueprintWindow() {
  return (
    // Mobile: sticky under the header, so the window keeps building (and the Dot keeps
    // working) while the captions scroll beneath it. Desktop: GSAP pins the whole room.
    // Desktop width is capped by the screen height, so the whole window (and the Dot
    // perched on it) always fits inside the pinned room — any screen, any zoom.
    <div className="bp-window-wrap arrive-fade sticky top-[calc(var(--pn-header-h)+0.75rem)] z-10 lg:relative lg:top-auto lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-[calc((100svh-var(--pn-header-h)-9rem)*1.6)] lg:justify-self-end">
      {/* The drafting table's dimension lines (desktop), tilting with the window. */}
      <div
        data-bp-dims=""
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden lg:block"
      >
        <span className="bp-dim bp-dim-x">
          <span className="bp-dim-label">1280 px</span>
        </span>
        <span className="bp-dim bp-dim-y">
          <span className="bp-dim-label">800 px</span>
        </span>
      </div>

      {/* Where the Dot starts: perched on the window's top edge. */}
      <div className="absolute -top-[calc(40px*1.125)] left-8 z-10">
        <DotActorView
          size="40px"
          name="blueprint"
          priority={30}
          attach="visible"
          attachWithin="[data-stage]"
          scrollReactions={false}
          interactive
        />
      </div>

      <div
        data-bp-window=""
        aria-hidden
        className="relative overflow-hidden rounded-md border border-line/60 bg-surface shadow-[0_24px_60px_-40px_rgb(30_30_30/0.45)]"
      >
        {/* Browser chrome, with the address: dev while it builds, the domain at launch. */}
        <div className="flex items-center gap-1.5 border-b border-line/40 px-4 py-3">
          {[0, 1, 2].map((d) => (
            <span key={d} className="size-2 rounded-full border border-line" />
          ))}
          <span className="relative ml-4 flex h-5 w-44 items-center rounded-sm bg-cream px-2 font-mono text-[10px] text-ink-soft">
            <span data-bp-url-dev="" className="absolute inset-x-2 opacity-0">
              localhost:3000
            </span>
            <span data-bp-url-live="" className="absolute inset-x-2 text-ink">
              {[...LIVE_URL].map((c, i) => (
                <span key={i} data-bp-url-char="">
                  {c}
                </span>
              ))}
            </span>
          </span>
          {/* The page's checks, then LIVE, at launch. */}
          <span className="ml-auto hidden items-center gap-1.5 sm:flex">
            {CHECKS.map((c) => (
              <span
                key={c}
                data-bp-check=""
                className="rounded-full border border-line/50 px-2 py-0.5 font-mono text-[10px] text-ink-soft"
              >
                ✓ {c}
              </span>
            ))}
          </span>
          <span
            data-bp-live=""
            className="ml-auto rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] tracking-wider text-bg uppercase sm:ml-0"
          >
            Live
          </span>
        </div>

        <div className="[container-type:inline-size] relative aspect-[16/10]">
          {/* The load bar at launch. */}
          <span
            data-bp-load=""
            className="absolute inset-x-0 top-0 z-20 h-0.5 origin-left bg-ink opacity-0"
          />

          {/* The page (it makes room for the editor while the code is written). */}
          <div data-bp-page="" className="absolute inset-0 origin-[0%_50%]">
            {/* Sketch: rough, hand-drawn strokes */}
            <svg
              data-bp-sketch=""
              viewBox="0 0 100 62.5"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-0"
            >
              {BLOCKS.map((b, i) => (
                <rect
                  key={i}
                  x={b.x + (i % 2 ? 0.6 : -0.4)}
                  y={(b.y + (i % 3 ? 0.5 : -0.3)) * 0.625}
                  width={b.w}
                  height={b.h * 0.625}
                  rx={0.8}
                  fill="none"
                  stroke="var(--pn-line)"
                  strokeWidth={0.35}
                  strokeDasharray="1.6 1.1"
                  transform={`rotate(${i % 2 ? 0.6 : -0.5} ${b.x} ${b.y * 0.625})`}
                />
              ))}
            </svg>

            {/* Wireframe → design comp → real page, sharing one geometry. */}
            {BLOCKS.map((b, i) => (
              <div
                key={i}
                className="absolute"
                style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
              >
                <span
                  data-bp-wire=""
                  className="absolute inset-0 rounded-[3px] border border-line/80 opacity-0"
                />
                <span
                  data-bp-fill=""
                  className={`absolute inset-0 origin-left rounded-[3px] opacity-0 ${fillClass[b.kind]}`}
                />
                <div data-bp-real="" className="absolute inset-0">
                  {realContent(b.kind, i)}
                </div>
              </div>
            ))}
          </div>

          {/* The editor: docks beside the page; each line makes its part of the page real. */}
          <div
            data-bp-code=""
            className="absolute inset-y-0 right-0 flex w-[40%] flex-col bg-charcoal font-mono text-[1.15cqw] leading-relaxed"
            // Off-canvas by default; GSAP owns `transform` here (no Tailwind translate-*).
            style={{ transform: "translateX(101%)" }}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-[1.6cqw] py-[0.9cqw] text-[color:var(--pn-night-text-soft)]">
              <span className="text-cream-light">page.tsx</span>
              <span>styles.css</span>
            </div>
            <div className="p-[1.6cqw]">
              {CODE.map((line, i) => (
                <p
                  key={i}
                  data-bp-line=""
                  data-makes={line.makes.join(" ")}
                  className="whitespace-pre opacity-0"
                >
                  {line.toks.map(([text, kind], j) => (
                    <span key={j} className={kind ? TOK_CLASS[kind] : "text-cream-light"}>
                      {text || " "}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>

          {/* Dot anchors for each phase */}
          {[
            [22, 30],
            [38, 80],
            [70, 40],
            [92, -7], // code: the browser bar's empty right end (clear of the code and the page)
            [82, 29],
          ].map(([x, y], i) => (
            <span
              key={i}
              data-dot-anchor={`bp-${i}`}
              className="absolute size-0"
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
