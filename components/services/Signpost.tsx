import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { SceneMotion } from "@/components/scenes/SceneMotion";
import type { Service } from "@/lib/cms/types";

/**
 * /services — the trail signpost. One wooden post, a direction board per service
 * (alternating left and right, each at its own slight angle, like a real trail sign).
 * Point at a board — hover or keyboard focus — and the panel beside it shows where that
 * route leads; click it to go there. The Dot stands at the foot of the post ("You are
 * here") and leans toward the board you're looking at (motion/signpost.ts).
 *
 * Server-rendered: every board is a real link to its service page, and every route's
 * details are in the HTML (the first one shown). Without JS the boards still work as
 * links and the panel shows the first route.
 */
const pad = (n: number) => String(n).padStart(2, "0");
const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -2];

export function Signpost({ services }: { services: Service[] }) {
  const n = services.length;
  return (
    <div
      data-scene="signpost"
      className="signpost grid items-start gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <SceneMotion scene="signpost" />

      {/* The post. */}
      <div className="signpost-post relative pt-2 pb-28">
        <span aria-hidden className="signpost-cap" />
        <nav aria-label="Service routes">
          <ul className="relative flex flex-col gap-2.5">
            {services.map((s, i) => (
              <li
                key={s.slug}
                className={
                  i % 2
                    ? "signpost-board-l flex justify-end"
                    : "signpost-board-r flex justify-start"
                }
              >
                <TransitionLink
                  href={`/services/${s.slug}`}
                  data-sign={i}
                  aria-describedby={`route-${s.slug}`}
                  aria-current={i === 0 ? "true" : undefined}
                  className="signpost-board"
                  style={{ ["--tilt" as string]: `${TILTS[i % TILTS.length]}deg` }}
                >
                  <span className="signpost-n">{pad(i + 1)}</span>
                  <span>{s.name}</span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <span aria-hidden className="signpost-ground" />
        {/* You are here: the Dot at the foot of the post. */}
        <div className="signpost-here">
          <DotActorView size="34px" name="signpost" priority={30} attach="visible" interactive />
          <span aria-hidden className="label text-ink">
            You are here
          </span>
        </div>
      </div>

      {/* Where the route leads: one panel per service, one shown at a time. */}
      <div className="signpost-panel">
        {services.map((s, i) => (
          <article
            key={s.slug}
            id={`route-${s.slug}`}
            data-route={i}
            data-on={i === 0 ? "" : undefined}
            className="signpost-route"
          >
            <div className="flex justify-between gap-3 border-b border-line/60 pb-3.5">
              <p className="label text-ink-soft">
                Route {pad(i + 1)} of {pad(n)}
              </p>
              <p aria-hidden className="label text-ink-soft">
                {i % 2 ? "← This way" : "This way →"}
              </p>
            </div>
            <h2 className="mt-7 text-[clamp(2.125rem,1.4rem+2.2vw,3.375rem)] leading-none tracking-[-0.035em]">
              {s.name}
            </h2>
            <p className="mt-4 max-w-[28ch] font-accent text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] leading-[1.15] italic">
              {s.summary}
            </p>
            {s.whoFor && (
              <div className="mt-7 max-w-[52ch]">
                <p className="label text-ink">Who it’s for</p>
                <p className="mt-1.5 text-ink-soft">{s.whoFor}</p>
              </div>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              <TransitionLink
                href={`/services/${s.slug}`}
                className="signpost-go inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 font-semibold text-bg"
              >
                Explore this route{" "}
                <span aria-hidden className="link-arrow">
                  →
                </span>
              </TransitionLink>
              <TransitionLink
                href="/contact"
                className="link-trail label text-ink-soft hover:text-ink"
              >
                Not sure? Tell us the summit{" "}
                <span aria-hidden className="link-arrow">
                  →
                </span>
              </TransitionLink>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
