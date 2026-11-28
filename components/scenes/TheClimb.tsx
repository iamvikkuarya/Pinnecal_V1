import type { CSSProperties } from "react";
import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Container } from "@/components/ui/Container";
import {
  CONTOURS3D,
  SUMMIT_SCREEN,
  VIEW,
  facing,
  project,
  routes3d,
  sides,
  summitMarker,
  sunAt,
} from "@/lib/mountain3d";
import { services } from "@/lib/site";
import { SceneMotion } from "./SceneMotion";
import { RiseHeading } from "@/components/motion/RiseHeading";

/**
 * Stage 3 — The Climb (brief §5): "Every route to the top."
 *
 * Stage 2 ends at a first peak on a contour map; here those contours rise into a 3D
 * mountain made of line-work. Seven trails (one per service) start round its foot and
 * switchback up to the summit (▲). Each time the route changes, the mountain turns until
 * that route faces you. The Dot is the sun, as in the hero: low in the sky beside the
 * peak, sinking as the routes are climbed. Different services, one top.
 * Geometry: lib/mountain3d.ts.
 *
 * - Desktop + motion: the section pins. Scrolling turns the mountain to each route and
 *   draws it up the slope (a climber pin at its tip), while its service shows on the
 *   right as a route card. By the end all seven trails reach the summit.
 * - Mobile / reduced motion: the mountain stays at the top of the screen (a card on
 *   mobile) and each service turns it to its route as it crosses the middle of the
 *   screen (instantly under reduced motion).
 * - No JS: a still mountain drawn on the server, every trail shown, every service listed.
 * Hovering a service highlights its route. Motion: motion/climb.ts, motion/mountain.ts.
 */

const ROUTES = routes3d(services.length);
/** The still view faces route 01, the first one the live view shows. */
const STILL_PHI = facing(ROUTES[0]!.bearing);
const STILL = {
  rings: CONTOURS3D.map((ring) => sides(ring, STILL_PHI)),
  routes: ROUTES.map((r) => {
    const head = project(r.points[0]!, STILL_PHI);
    return {
      ...sides(r.points, STILL_PHI),
      head,
      label: project(r.label, STILL_PHI),
      near: head.depth >= -0.05,
    };
  }),
};
const SUMMIT_LEFT = `${(SUMMIT_SCREEN.x / VIEW.width) * 100}%`;
const SUMMIT_TOP = `${(SUMMIT_SCREEN.y / VIEW.height) * 100}%`;
const SUN_START = sunAt(0);

export function TheClimb() {
  return (
    <section id="the-climb" data-scene="climb" data-stage="3" aria-labelledby="climb-title">
      <SceneMotion scene="climb" />
      <div data-climb-pin="" className="relative py-[var(--pn-section)]">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <RiseHeading
              id="climb-title"
              className="max-w-xl text-h2"
              text="Every route to the top."
            />
            <TransitionLink
              href="/services"
              className="link-trail label rounded-sm text-ink-soft hover:text-ink"
            >
              All services{" "}
              <span aria-hidden className="link-arrow">
                →
              </span>
            </TransitionLink>
          </div>

          <div className="climb-grid mt-10 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            {/* The trail map. Mobile: a map card that stays on screen while the services
                scroll beneath it. Desktop: the left of the pinned scene. */}
            <div
              data-climb-map=""
              className="climb-map sticky top-[calc(var(--pn-header-h)+0.5rem)] z-10 self-start lg:col-span-7"
            >
              <div
                data-mountain-frame=""
                className="climb-map-frame arrive-fade relative mx-auto aspect-[1000/740] w-full"
              >
                {/* The Dot is the sun here, as in the hero: low in the sky beside the
                    mountain, with its peach glow, behind the mountain's lines. It sinks
                    toward the right as the routes are climbed, like the day getting later
                    (motion/climb.ts moves it); it looks down each new trail. */}
                <div
                  data-climb-dot=""
                  data-climb-sun=""
                  className="pointer-events-none absolute [--climb-dot-size:26px] lg:[--climb-dot-size:38px]"
                  style={
                    {
                      left: `${SUN_START.x}%`,
                      top: `${SUN_START.y}%`,
                      translate: "-50% -50%",
                    } as CSSProperties
                  }
                >
                  <div className="sun-glow absolute top-1/2 left-1/2 size-[calc(var(--climb-dot-size)*5)] -translate-1/2 rounded-full" />
                  <div className="relative">
                    <DotActorView
                      size="var(--climb-dot-size)"
                      name="climb"
                      priority={30}
                      attach="visible"
                      attachWithin="[data-stage]"
                      scrollReactions={false}
                      interactive
                    />
                  </div>
                </div>

                {/* The still mountain, drawn on the server: what you see without JS and
                    before the live one takes over (then it's hidden, globals.css). */}
                <svg
                  aria-hidden
                  data-mountain-still=""
                  viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
                  className="absolute inset-0 h-full w-full"
                  fill="none"
                  strokeLinecap="round"
                >
                  {STILL.rings.map((r, i) => (
                    <g key={i} stroke="var(--pn-line)" vectorEffect="non-scaling-stroke">
                      <path d={r.back} strokeOpacity={0.22} vectorEffect="non-scaling-stroke" />
                      <path d={r.front} strokeOpacity={0.62} vectorEffect="non-scaling-stroke" />
                    </g>
                  ))}
                  {STILL.routes.map((r, i) => (
                    <g key={i}>
                      <path
                        d={r.back}
                        stroke="var(--pn-ink-soft)"
                        strokeOpacity={0.3}
                        strokeWidth={1.5}
                        strokeDasharray="6 6"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={r.front}
                        stroke="var(--pn-ink-soft)"
                        strokeWidth={1.5}
                        strokeDasharray="6 6"
                        vectorEffect="non-scaling-stroke"
                      />
                      <circle
                        cx={r.head.x}
                        cy={r.head.y}
                        r={6.5}
                        fill="var(--pn-node-fill)"
                        stroke="var(--pn-ink-soft)"
                        strokeWidth={1.25}
                        opacity={r.near ? 1 : 0.4}
                        vectorEffect="non-scaling-stroke"
                      />
                      <text
                        x={r.label.x}
                        y={r.label.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="climb-route-num"
                        opacity={r.near ? 1 : 0.4}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </text>
                    </g>
                  ))}
                  {/* The summit marker. */}
                  <path
                    d={summitMarker(SUMMIT_SCREEN)}
                    fill="var(--pn-node-fill)"
                    stroke="var(--pn-ink)"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {/* The live mountain (motion/mountain.ts): turns to face each route. */}
                <canvas aria-hidden data-mountain="" className="absolute inset-0 h-full w-full" />

                {/* "The top", over the summit marker (the ▲ is drawn with the mountain). */}
                <span
                  aria-hidden
                  className="label pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-ink-soft"
                  style={{ left: SUMMIT_LEFT, top: `calc(${SUMMIT_TOP} - 1.1rem)` }}
                >
                  The top
                </span>
              </div>
            </div>

            {/* The services, one per route. Mobile / reduced motion: a list. Desktop + motion:
                a route card — only the active service shows, large, and each new route
                brings in its own card — with a progress row that mirrors the map. */}
            <div className="lg:col-span-5">
              <ol data-climb-track="" className="climb-list relative grid gap-10">
                {services.map((s, i) => (
                  <li key={s.slug} data-node="" data-node-index={i} className="climb-node">
                    <div className="climb-row flex items-baseline gap-4">
                      <span className="label w-6 shrink-0 text-ink-soft">
                        <span className="climb-of">Route </span>
                        {String(i + 1).padStart(2, "0")}
                        <span className="climb-of">
                          {" "}
                          / {String(services.length).padStart(2, "0")}
                        </span>
                      </span>
                      <h3 className="font-display text-h3">
                        <TransitionLink
                          href={`/services/${s.slug}`}
                          className="rounded-sm underline decoration-transparent underline-offset-[6px] hover:decoration-ink"
                        >
                          {s.name}
                        </TransitionLink>
                      </h3>
                    </div>
                    <p data-node-summary="" className="mt-2 pl-10 text-ink">
                      {s.summary}{" "}
                      <TransitionLink
                        href={`/services/${s.slug}`}
                        tabIndex={-1}
                        className="link-trail whitespace-nowrap text-ink underline decoration-line underline-offset-[6px] hover:decoration-ink"
                      >
                        Explore{" "}
                        <span aria-hidden className="link-arrow">
                          →
                        </span>
                      </TransitionLink>
                    </p>
                  </li>
                ))}
              </ol>
              {/* Route progress (desktop + motion): climbed · current · still to climb.
                  Each stop takes you to its route (climb.ts); its name shows on hover/focus. */}
              <nav aria-label="Routes" className="climb-progress">
                {services.map((s, i) => (
                  <button
                    key={s.slug}
                    type="button"
                    data-climb-step=""
                    data-name={s.name}
                    aria-label={`Route ${String(i + 1).padStart(2, "0")}: ${s.name}`}
                    className="climb-step"
                  >
                    <span aria-hidden className="climb-step-dot" />
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
