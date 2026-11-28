import type { CSSProperties } from "react";
import { DotActorView } from "@/components/dot/DotActorView";
import { NEXT_TOP, ROUTE_D, STOPS, SUMMIT_VIEW, stopTranslate, walkedD } from "@/lib/summit-route";
import { SceneMotion } from "./SceneMotion";

/* ------------------------------------------------------------------ the next peak */

const W = SUMMIT_VIEW.width;
const H = SUMMIT_VIEW.height;
/** The summit we're standing on (ink wash, foreground left). Its top is SUMMIT. */
const OURS =
  "M0 480 L0 338 L62 300 L104 276 L150 228 L178 246 L206 262 L246 292 L300 348 L360 392 L600 430 L600 480 Z";
const OURS_RIDGE =
  "M0 338 L62 300 L104 276 L150 228 L178 246 L206 262 L246 292 L300 348 L360 392 L600 430";
/** The next peak across the valley: taller, drawn as a plan until it's climbed. */
const NEXT =
  "M290 470 L352 362 L384 378 L432 250 L456 266 L486 150 L512 196 L534 184 L572 262 L600 300";
const NEXT_SPURS = "M486 150 L470 232 L446 300 M486 150 L506 240 L530 296 M432 250 L420 320";
/** The sea of ranges far below the summit. */
const BELOW = [
  "M0 372 C60 352 110 368 170 350 S290 330 350 352 S470 366 600 344",
  "M0 404 C70 384 140 402 210 386 S330 372 400 392 S520 404 600 384",
  "M0 436 C80 420 150 434 240 420 S370 410 440 428 S540 438 600 424",
];
const pct = (p: { x: number; y: number }) => ({
  left: `${(p.x / W) * 100}%`,
  top: `${(p.y / H) * 100}%`,
});

/**
 * The view from the summit — and the form is the climb.
 *
 * We stand on this climb's top (the Dot, flag in hand), with the ranges far below,
 * looking across at the next peak: taller, drawn only as a dashed plan. As the visitor
 * fills in the enquiry form beside it, the Dot walks the route across to that peak, one
 * stop per completed step, and the peak's label becomes theirs. When the enquiry is sent
 * the Dot reaches the top, the plan inks in, and the label reads "…'s climb starts now".
 *
 * Rendered on the server in its starting state (no JavaScript of its own on the page);
 * the behaviour is motion/summit.ts, loaded only as the visitor nears the Summit.
 */
export function SummitClimb() {
  return (
    <div
      data-scene="summit"
      className="arrive relative mt-4 lg:col-span-6 lg:mt-0"
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <SceneMotion scene="summit" />
      <svg
        aria-hidden
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="summit-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.3" style={{ stopColor: "var(--pn-charcoal)" }} stopOpacity={0.13} />
            <stop offset="1" style={{ stopColor: "var(--pn-charcoal)" }} stopOpacity={0.03} />
          </linearGradient>
          {/* Everything behind our summit is hidden where it stands. */}
          <mask
            id="summit-behind"
            maskUnits="userSpaceOnUse"
            x={-50}
            y={-50}
            width={W + 100}
            height={H + 100}
          >
            <rect x={-50} y={-50} width={W + 100} height={H + 100} fill="white" />
            <path d={OURS} fill="black" />
          </mask>
          {/* The foot of the scene fades out (no hard edge). */}
          <linearGradient
            id="summit-foot"
            gradientUnits="userSpaceOnUse"
            x1={0}
            y1={330}
            x2={0}
            y2={H}
          >
            <stop offset="0" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity={0} />
          </linearGradient>
          {/* …and its left edge too. */}
          <linearGradient
            id="summit-side"
            gradientUnits="userSpaceOnUse"
            x1={0}
            y1={0}
            x2={170}
            y2={0}
          >
            <stop offset="0" stopColor="white" stopOpacity={0} />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <mask
            id="summit-left"
            maskUnits="userSpaceOnUse"
            x={-50}
            y={-50}
            width={W + 100}
            height={H + 100}
          >
            <rect x={-50} y={-50} width={W + 100} height={H + 100} fill="url(#summit-side)" />
          </mask>
          <mask
            id="summit-fade"
            maskUnits="userSpaceOnUse"
            x={-50}
            y={-50}
            width={W + 100}
            height={H + 100}
          >
            <rect x={-50} y={-50} width={W + 100} height={H + 100} fill="url(#summit-foot)" />
          </mask>
        </defs>
        <g mask="url(#summit-left)">
          <g mask="url(#summit-fade)">
            <g mask="url(#summit-behind)">
              {/* Far below: the ranges we climbed past. */}
              {BELOW.map((d, i) => (
                <path key={i} d={d} className="summit-line" strokeOpacity={0.22 + i * 0.1} />
              ))}
              {/* The next peak: a plan, then (once you send) inked in. */}
              <g className="next-peak-plan">
                <path d={NEXT} className="summit-line" strokeDasharray="5 6" strokeWidth={1.5} />
                <path d={NEXT_SPURS} className="summit-line" strokeDasharray="3 6" />
              </g>
              <g className="next-peak-ink">
                <path d={NEXT} className="summit-line" stroke="var(--pn-ink)" strokeWidth={1.75} />
                <path d={NEXT_SPURS} className="summit-line" stroke="var(--pn-ink-soft)" />
              </g>
            </g>
            {/* Our summit, in the hero's ink wash. */}
            <path d={OURS} fill="url(#summit-wash)" />
            <path
              d={OURS_RIDGE}
              className="summit-line"
              stroke="var(--pn-ink-soft)"
              strokeWidth={1.5}
            />
          </g>
        </g>
        {/* The route across, and the part already walked. */}
        <path d={ROUTE_D} className="summit-line" strokeDasharray="1.5 6" strokeOpacity={0.8} />
        <path
          data-summit-walked=""
          d={walkedD(0)}
          className="summit-line"
          stroke="var(--pn-ink)"
          strokeWidth={1.75}
          strokeDasharray="5 5"
        />
        {STOPS.slice(1, -1).map((p, i) => (
          <circle
            key={i}
            data-summit-waypoint=""
            cx={p.x}
            cy={p.y}
            r={4}
            className="summit-waypoint"
          />
        ))}
        {/* The next summit's marker and the leader line up to its label. */}
        <path
          d={`M${NEXT_TOP.x} ${NEXT_TOP.y - 18} L${NEXT_TOP.x} 64`}
          className="summit-line"
          strokeDasharray="2 4"
        />
        <path
          d={`M${NEXT_TOP.x} ${NEXT_TOP.y - 15} l7 12 h-14 Z`}
          className="next-peak-marker"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </svg>

      {/* The label, like a panorama board (HTML, so it stays crisp). Announced only on
          arrival (motion/summit.ts), never per keystroke. */}
      <div
        data-summit-label=""
        aria-live="off"
        className="absolute w-72 -translate-x-1/2 -translate-y-full pb-2 text-center"
        style={{ left: pct(NEXT_TOP).left, top: `${(56 / H) * 100}%` }}
      >
        <p data-summit-kicker="" className="label text-ink-soft">
          The next peak
        </p>
        <p data-summit-title="" className="mt-1 font-display text-xl text-ink">
          Your project
        </p>
        <p data-summit-sub="" className="mt-0.5 text-sm text-ink-soft">
          ? m
        </p>
      </div>

      {/* The Dot, flag in hand: it starts on our summit and walks the route as the form
          is filled in. The layer is the scene's size and moves by translate (transform
          only); main's overflow-x: clip keeps it from widening the page. */}
      <div
        data-summit-walker=""
        className="summit-walker pointer-events-none absolute inset-0"
        style={{ translate: stopTranslate(0) } as CSSProperties}
      >
        <div
          className="pointer-events-auto absolute top-0 left-0"
          style={{ translate: "-50% -90%" }}
        >
          <DotActorView
            size="clamp(34px, 3.4vw, 46px)"
            name="summit"
            priority={30}
            attach="visible"
            attachWithin="[data-stage]"
            props={["flag"]}
            gaze={{ x: 4, y: -2 }}
            interactive
          />
        </div>
      </div>
    </div>
  );
}
