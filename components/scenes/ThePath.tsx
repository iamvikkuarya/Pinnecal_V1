import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { cn } from "@/lib/cn";
import { contourRings } from "@/lib/contours";
import { demo } from "@/lib/demo";
import { SceneMotion } from "./SceneMotion";
import { RiseHeading } from "@/components/motion/RiseHeading";

/**
 * Stage 2 — The Path (brief §5): "Every peak starts with a path." A footpath draws
 * itself as you scroll past three short statements and leads to a summit; the Dot walks
 * it. Then the key numbers.
 * Without JS (or with reduced motion) the path is simply drawn and the Dot rests at its end.
 */

// TODO: confirm — statement copy drafted from the brief's three prompts.
const STATEMENTS = [
  {
    kicker: "What we do",
    text: "We design and build websites, web apps and mobile products — strategy to launch, under one roof.",
  },
  {
    kicker: "Who we do it for",
    text: "Founders and teams who want a product people remember, not another template.",
  },
  {
    kicker: "Why we’re different",
    text: "Design-led and engineered with care: every detail is crafted, every page is fast.",
  },
];

/** No-JS fallback: a winding trail, top → bottom (viewBox 200 × 1000, stretched to the lane). */
const TRAIL =
  "M100 0 C170 150, 170 250, 100 360 C30 470, 30 580, 100 690 C170 800, 30 900, 100 1000";

/** Contour lines around the summit the path leads to. */
const RINGS = contourRings({ seed: 7, rings: 6, inner: 52, outer: 240 });

// Brief §5: projects shipped, years, client rating, countries served — real numbers only.
const NUMBERS = ["Projects shipped", "Years climbing", "Client rating", "Countries served"];

export function ThePath() {
  return (
    <section
      id="the-path"
      data-scene="path"
      data-stage="2"
      aria-labelledby="path-title"
      className="relative overflow-hidden py-[var(--pn-section)]"
    >
      <SceneMotion scene="path" />

      <Container className="relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RiseHeading
            id="path-title"
            className="max-w-xl text-h2"
            text="Every peak starts with a path."
          />
          <TransitionLink
            href="/process"
            className="link-trail label rounded-sm text-ink-soft hover:text-ink"
          >
            How we work{" "}
            <span aria-hidden className="link-arrow">
              →
            </span>
          </TransitionLink>
        </div>

        {/* "Every peak starts with a path": a map-style footpath that draws itself as you
            scroll, switching back toward each statement (a waymark pops in as the Dot
            passes), and ends at a summit on a little contour map, where the Dot takes the
            summit's place. The Dot stays at the middle of the screen, beside what you read.
            Small screens: a narrow lane left of the text (inside the 4rem indent).
            Desktop: the gap between the alternating statements. Motion: motion/path.ts. */}
        <div data-path-lane="" className="relative mt-14 pt-10 pb-28 lg:mt-16 lg:pt-14 lg:pb-32">
          {/* Clip box for the transform-only reveal (path.ts); the svg sits inside it. */}
          <div
            aria-hidden
            data-path-clip=""
            className={
              "pointer-events-none absolute inset-y-0 left-0 h-full w-10 overflow-hidden lg:left-1/2 lg:w-[18%] lg:-translate-x-1/2"
            }
          >
            <svg
              aria-hidden
              data-path-svg=""
              className="block h-full w-full"
              viewBox="0 0 200 1000"
              preserveAspectRatio="none"
              fill="none"
            >
              {/* Dashed like a footpath on a map. path.ts redraws it in real pixels. */}
              <path
                data-path-trail=""
                d={TRAIL}
                stroke="var(--pn-ink-soft)"
                strokeWidth={1.5}
                strokeDasharray="5 6"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Waymarks, one per statement: path.ts places the outer span on the switchbacks
              (GSAP owns its transform); the inner pin pops in with CSS when the Dot passes. */}
          {STATEMENTS.map((s) => (
            <span
              key={s.kicker}
              aria-hidden
              data-path-mark=""
              className="pointer-events-none invisible absolute top-0 left-0"
              style={{ translate: "-50% -50%" }}
            >
              <span className="path-mark block" />
            </span>
          ))}

          {/* The summit the path leads to: a little contour map with a ▲ marker. Its rings
              fade out toward the edge so they never crowd the statements or the numbers. */}
          <div
            aria-hidden
            data-path-peak=""
            className="pointer-events-none absolute top-full left-5 size-[13rem] -translate-1/2 lg:left-1/2 lg:size-[22rem]"
          >
            <svg
              viewBox="-250 -250 500 500"
              className="absolute inset-0 h-full w-full [mask-image:radial-gradient(closest-side,black_50%,transparent)]"
              fill="none"
            >
              {RINGS.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  stroke="var(--pn-line)"
                  strokeOpacity={0.7}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <svg
              data-path-summit=""
              viewBox="0 0 20 18"
              className="path-summit absolute top-1/2 left-1/2 w-4 -translate-1/2"
            >
              <path
                d="M10 1.5 18.5 16.5H1.5Z"
                fill="var(--pn-node-fill)"
                stroke="var(--pn-ink)"
                strokeWidth={1.5}
                strokeLinejoin="round"
              />
            </svg>
            <span className="label absolute top-1/2 left-[calc(50%+1.75rem)] -translate-y-1/2 whitespace-nowrap text-ink-soft">
              First peak
            </span>
          </div>

          {/* The Dot riding the trail. path.ts moves this wrapper to the trail's tip. */}
          <div
            data-path-dot=""
            className="pointer-events-none absolute top-0 left-0 z-10 [--path-dot:24px] lg:[--path-dot:36px]"
            style={{ translate: "-50% -50%" }}
          >
            <DotActorView
              size="var(--path-dot)"
              name="path"
              priority={30}
              attach="visible"
              attachWithin="[data-stage]"
              scrollReactions={false}
              interactive
            />
          </div>

          <ol className="space-y-24 pl-16 lg:space-y-40 lg:pl-0">
            {STATEMENTS.map((s, i) => (
              <Reveal
                as="li"
                key={s.kicker}
                data-path-stop=""
                className={cn(
                  "relative max-w-md lg:w-[38%] lg:max-w-none",
                  i % 2 === 1 && "lg:ml-auto",
                )}
              >
                <p className="label text-ink-soft">
                  {String(i + 1).padStart(2, "0")} · {s.kicker}
                </p>
                <p className="mt-4 font-display text-h3">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal
          as="dl"
          className="relative mt-10 grid grid-cols-2 gap-x-6 gap-y-12 border-t border-line/40 pt-10 lg:mt-12 lg:grid-cols-4"
        >
          {NUMBERS.map((label) => (
            <div key={label}>
              <dt className="label text-ink-soft">{label}</dt>
              <dd className="mt-3 font-display text-h2">
                {demo?.numbers[label] ?? (
                  <span className="align-middle text-base">
                    <Todo>number</Todo>
                  </span>
                )}
              </dd>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
