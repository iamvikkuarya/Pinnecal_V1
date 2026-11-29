import { Img } from "@/components/cms/Img";
import { DotActorView } from "@/components/dot/DotActorView";
import { TransitionLink } from "@/components/motion/PageTransition";
import { SceneMotion } from "@/components/scenes/SceneMotion";
import { ServiceIcon } from "@/components/scenes/ServiceIcon";
import type { Project, Service } from "@/lib/cms/types";

/**
 * /services — the trail signpost, drawn in the site's line-art. A post of two thin
 * lines; one arrow board per service (outlined in ink, alternating right and left, each
 * hanging at its own slight angle, swinging a little when pointed at). Point at a board
 * — hover or keyboard focus — and the route card beside it shows where that route leads:
 * what you leave with, who it's for and the climbs already made on it (real projects
 * with that service). Click a board to go there. The Dot stands at the foot of the post
 * ("You are here") and leans toward the board you're looking at (motion/signpost.ts).
 *
 * Server-rendered: every board is a real link, and every route card is in the HTML (the
 * first one shown). Without JS the boards still work as links.
 */
const pad = (n: number) => String(n).padStart(2, "0");
const TILTS = [-1.2, 1, -0.6, 1.3, -1, 0.7, -1.3];
/** Board outlines (viewBox 0 0 100 100, stretched): an arrow pointing right / left. */
const ARROW_R = "0,0 94,0 100,50 94,100 0,100";
const ARROW_L = "6,0 100,0 100,100 6,100 0,50";

export function Signpost({ services, projects }: { services: Service[]; projects: Project[] }) {
  const n = services.length;
  return (
    <div
      data-scene="signpost"
      className="signpost grid items-start gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
    >
      <SceneMotion scene="signpost" />

      {/* The post. */}
      <div className="signpost-post relative pt-2 pb-28">
        <nav aria-label="Service routes">
          <ul className="relative flex flex-col gap-3">
            {services.map((s, i) => (
              <li key={s.slug} className={i % 2 ? "signpost-l" : "signpost-r"}>
                <TransitionLink
                  href={`/services/${s.slug}`}
                  data-sign={i}
                  aria-describedby={`route-${s.slug}`}
                  aria-current={i === 0 ? "true" : undefined}
                  className="signpost-board"
                  style={{
                    ["--tilt" as string]: `${TILTS[i % TILTS.length]}deg`,
                    ["--swing" as string]: `${i % 2 ? 3.5 : -3.5}deg`,
                  }}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="signpost-face"
                  >
                    <polygon points={i % 2 ? ARROW_L : ARROW_R} />
                  </svg>
                  <ServiceIcon slug={s.slug} className="size-[22px] shrink-0" />
                  <span>{s.name}</span>
                  <span className="signpost-n">{pad(i + 1)}</span>
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <span aria-hidden className="signpost-ground" />
        {/* You are here: the Dot at the foot of the post. */}
        <div className="signpost-here">
          <DotActorView size="32px" name="signpost" priority={30} attach="visible" interactive />
        </div>
        <span aria-hidden className="signpost-here-label label text-ink-soft">
          You are here
        </span>
      </div>

      {/* Where the route leads: one card per service, one shown at a time. */}
      <div className="signpost-panel">
        {services.map((s, i) => {
          const climbs = projects.filter((p) => p.services.includes(s.slug)).slice(0, 4);
          return (
            <article
              key={s.slug}
              id={`route-${s.slug}`}
              data-route={i}
              data-on={i === 0 ? "" : undefined}
              className="signpost-route"
            >
              <div className="signpost-route-top">
                <p className="label flex items-center gap-2.5 text-ink-soft">
                  <ServiceIcon slug={s.slug} className="size-5 text-ink" />
                  Route {pad(i + 1)} of {pad(n)}
                </p>
                <p className="label text-ink-soft">
                  {climbs.length
                    ? `${climbs.length} ${climbs.length === 1 ? "climb" : "climbs"} made`
                    : "Open route"}
                </p>
              </div>

              <div className="signpost-route-body">
                <div>
                  <h2 className="text-[clamp(2rem,1.4rem+1.8vw,2.75rem)] leading-none font-bold tracking-[-0.035em]">
                    {s.name}
                  </h2>
                  <p className="mt-2.5 font-accent text-[1.5rem] leading-[1.2] italic">
                    {s.summary}
                  </p>
                </div>

                <div className="grid gap-7 border-t border-line/30 pt-5 sm:grid-cols-[1.25fr_1fr]">
                  {s.deliverables.length > 0 && (
                    <div>
                      <h3 className="label text-ink-soft">What you leave with</h3>
                      <ul className="signpost-ticks mt-2.5 grid gap-2">
                        {s.deliverables.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {s.whoFor && (
                    <div>
                      <h3 className="label text-ink-soft">Who it’s for</h3>
                      <p className="mt-2.5 text-[0.9625rem] text-ink-soft">{s.whoFor}</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="label text-ink-soft">Climbs on this route</h3>
                  {climbs.length ? (
                    <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {climbs.map((p) => (
                        <li key={p.slug}>
                          <TransitionLink
                            href={`/work/${p.slug}`}
                            className="signpost-climb"
                            title={p.title}
                          >
                            {p.preview?.kind === "image" || p.hero?.kind === "image" ? (
                              <Img
                                src={(p.preview?.kind === "image" ? p.preview : p.hero)!.url}
                                alt=""
                                fill
                                sizes="160px"
                              />
                            ) : null}
                            <span>{p.client ?? p.title}</span>
                          </TransitionLink>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="signpost-first">
                      <p>
                        <b className="font-semibold text-ink">No climb here yet.</b> Yours could be
                        the first on this route.
                      </p>
                      <TransitionLink href="/contact" className="link-trail font-semibold text-ink">
                        Start it{" "}
                        <span aria-hidden className="link-arrow">
                          →
                        </span>
                      </TransitionLink>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <TransitionLink
                    href={`/services/${s.slug}`}
                    className="signpost-go inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 font-semibold text-bg"
                  >
                    Explore this route{" "}
                    <span aria-hidden className="link-arrow">
                      →
                    </span>
                  </TransitionLink>
                  <TransitionLink href="/contact" className="link-trail font-semibold text-ink">
                    Start a project{" "}
                    <span aria-hidden className="link-arrow">
                      →
                    </span>
                  </TransitionLink>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
