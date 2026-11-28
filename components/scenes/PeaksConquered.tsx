import type { CSSProperties } from "react";
import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { getFeaturedProjects } from "@/lib/cms";
import type { Project } from "@/lib/cms/types";
import { ridgelineRange } from "@/lib/ridgeline";
import { RiseHeading } from "@/components/motion/RiseHeading";

/**
 * Stage 4 — Peaks Conquered (brief §5): "Peaks we've conquered."
 *
 * Its own look, not Stage 3's: a full-width range drawn as stacked ridgelines, the land
 * sliced into rows from the far horizon to the near foothills (lib/ridgeline.ts), as seen
 * from a high viewpoint. The featured projects are its high peaks. Like the panorama
 * boards at a viewpoint, each peak has a thin leader line up to its label — client,
 * title, result, link — all visible at once. Hovering or focusing a label lights its
 * peak. The ridgelines sit in three depth layers that drift at different speeds as the
 * section scrolls by (CSS, compositor-only; off under reduced motion). The Dot is the
 * sun low over the far range.
 *
 * Desktop: labels above the range. Smaller screens: the range, then the labels as a list.
 * Drawn on the server: no JavaScript. Projects come from the CMS ("featured").
 */
export async function PeaksConquered() {
  const projects = await getFeaturedProjects(5);
  const range = ridgelineRange(projects.length);
  const { width: W, height: H } = range.view;
  const at = (i: number) => {
    const s = range.summits[i]!;
    return { left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%` };
  };
  // Labels as wide as the space between peaks allows (so a result sits on one line).
  const gap = projects.length > 1 ? 64 / (projects.length - 1) : 60;
  const labelWidth = `min(20rem, calc(${gap}% - 1.5rem))`;
  // The sun rests just above the far ridge, to the right of the last peak.
  const SUN_X = 0.91;
  const sun = { left: `${SUN_X * 100}%`, top: `${((range.topAt(SUN_X) - 48) / H) * 100}%` };

  return (
    <section
      id="peaks"
      data-stage="4"
      aria-labelledby="peaks-title"
      className="pt-[var(--pn-section)] pb-[var(--pn-section)] lg:pb-0"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RiseHeading
            id="peaks-title"
            className="max-w-xl text-h2"
            text="Peaks we’ve conquered."
          />
          <TransitionLink
            href="/work"
            className="link-trail label rounded-sm text-ink-soft hover:text-ink"
          >
            All work{" "}
            <span aria-hidden className="link-arrow">
              →
            </span>
          </TransitionLink>
        </div>

        {/* Desktop: the labels, each above its peak (the leader lines run down to it). */}
        <ol
          aria-label="Featured projects"
          className="arrive-fade relative mt-14 hidden h-44 lg:block"
        >
          {projects.map((p, i) => (
            <li
              key={p.slug}
              data-peak-label={i}
              className="absolute bottom-0 -translate-x-1/2 pb-4 text-center"
              style={{ left: at(i).left, width: labelWidth }}
            >
              <PeakLabel project={p} index={i} />
            </li>
          ))}
        </ol>

        <div className="arrive-fade relative lg:mt-0" style={{ aspectRatio: `${W} / ${H}` }}>
          {/* The Dot: the sun, low over the far range (behind the ridgelines). */}
          <div
            className="pointer-events-none absolute [--peaks-dot:24px] lg:[--peaks-dot:34px]"
            style={{ ...sun, translate: "-50% -50%" } as CSSProperties}
          >
            <div className="sun-glow absolute top-1/2 left-1/2 size-[calc(var(--peaks-dot)*5)] -translate-1/2 rounded-full" />
            <div className="relative">
              <DotActorView
                size="var(--peaks-dot)"
                name="peaks"
                priority={30}
                attach="visible"
                attachWithin="[data-stage]"
                scrollReactions={false}
                interactive
              />
            </div>
          </div>

          {/* The range: three depth layers, far to near. */}
          {range.layers.map((layer, li) => (
            <svg
              key={li}
              aria-hidden
              data-ridge-layer={li}
              viewBox={`0 0 ${W} ${H}`}
              className="ridge-layer absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <defs>
                {/* Each peak's highlight fades out softly around it (no ragged ends). */}
                {range.summits.map((s, i) => (
                  <radialGradient
                    key={i}
                    id={`ridge-glow-${li}-${i}`}
                    gradientUnits="userSpaceOnUse"
                    cx={s.x}
                    cy={s.y + 150}
                    r={range.spans[i]}
                    gradientTransform={`translate(${s.x} ${s.y + 150}) scale(1 0.75) translate(${-s.x} ${-(s.y + 150)})`}
                  >
                    <stop offset="0.45" stopColor="white" />
                    <stop offset="1" stopColor="white" stopOpacity={0} />
                  </radialGradient>
                ))}
                {range.summits.map((_, i) => (
                  <mask
                    key={i}
                    id={`ridge-mask-${li}-${i}`}
                    maskUnits="userSpaceOnUse"
                    x={-W}
                    y={-H}
                    width={W * 3}
                    height={H * 3}
                  >
                    <rect
                      x={-W}
                      y={-H}
                      width={W * 3}
                      height={H * 3}
                      fill={`url(#ridge-glow-${li}-${i})`}
                    />
                  </mask>
                ))}
              </defs>
              <defs>
                {/* The rows, drawn once and reused below. Each has its own weight (far
                    rows light, near rows fading out); --lit (set on a <use>) lifts them
                    all to full ink for the highlighted peak. */}
                <g id={`ridge-rows-${li}`}>
                  {layer.map((row, ri) => (
                    <path
                      key={ri}
                      d={row.d}
                      vectorEffect="non-scaling-stroke"
                      style={{
                        stroke: "var(--ridge-stroke, var(--pn-line))",
                        strokeOpacity: `max(${row.o}, var(--lit, 0))`,
                        strokeWidth: `calc(${row.w}px + var(--lit, 0) * 0.5px)`,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                      }}
                    />
                  ))}
                </g>
              </defs>
              <use href={`#ridge-rows-${li}`} />
              {/* The peak in focus: the same rows in ink, masked softly to that peak. */}
              {range.summits.map((_, i) => (
                <g key={i} data-ridge-glow={i} mask={`url(#ridge-mask-${li}-${i})`}>
                  <use
                    href={`#ridge-rows-${li}`}
                    style={{ "--lit": 1, "--ridge-stroke": "var(--pn-ink)" } as CSSProperties}
                  />
                </g>
              ))}
            </svg>
          ))}

          {/* Summits: a ▲ on each, and the leader line up to its label (desktop). */}
          {projects.map((p, i) => (
            <div key={p.slug} aria-hidden>
              <span
                data-ridge-leader={i}
                className="ridge-leader absolute -top-4 hidden w-px -translate-x-1/2 lg:block"
                style={{ left: at(i).left, height: `calc(${at(i).top} + 1rem - 14px)` }}
              />
              <svg
                viewBox="0 0 20 18"
                data-ridge-summit={i}
                className="ridge-summit absolute w-4 -translate-x-1/2 -translate-y-full"
                style={at(i)}
              >
                <path d="M10 1.5 18.5 16.5H1.5Z" strokeWidth={1.5} strokeLinejoin="round" />
              </svg>
            </div>
          ))}
          {/* Hovering a peak itself lights it too; clicking opens its case study. */}
          {projects.map((p, i) => (
            <TransitionLink
              key={p.slug}
              href={`/work/${p.slug}`}
              dive
              data-peak-hit={i}
              tabIndex={-1}
              aria-hidden
              className="absolute -translate-x-1/2"
              style={{
                left: at(i).left,
                top: at(i).top,
                width: `${((range.spans[i] ?? 200) / W) * 70}%`,
                height: "55%",
              }}
            />
          ))}
        </div>

        {/* Smaller screens: the labels as a list under the range. */}
        <ol className="mt-10 grid gap-10 sm:grid-cols-2 lg:hidden">
          {projects.map((p, i) => (
            <li key={p.slug} data-peak-label={i}>
              <PeakLabel project={p} index={i} />
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function PeakLabel({ project: p, index: i }: { project: Project; index: number }) {
  return (
    <>
      <p className="label text-ink-soft">
        {String(i + 1).padStart(2, "0")} · {p.client ?? <Todo>client</Todo>}
      </p>
      <h3 className="mt-2 font-display text-lg leading-snug">
        <TransitionLink
          href={`/work/${p.slug}`}
          dive
          data-dot-curious=""
          className="rounded-sm underline decoration-transparent underline-offset-[5px] hover:decoration-ink"
        >
          {p.placeholder ? <Todo>{p.title.replace(/^TODO:\s*/, "")}</Todo> : p.title}
        </TransitionLink>
      </h3>
      <p className="mt-1 font-display text-h3 text-ink">
        {p.headlineResult ?? <Todo>headline result</Todo>}
      </p>
    </>
  );
}
