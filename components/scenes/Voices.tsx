import { Img } from "@/components/cms/Img";
import { DotActorView } from "@/components/dot/DotActorView";
import { RiseHeading } from "@/components/motion/RiseHeading";
import { Container } from "@/components/ui/Container";
import { Todo } from "@/components/ui/Todo";
import { getProjects, getTestimonials } from "@/lib/cms";
import { SceneMotion } from "./SceneMotion";

/**
 * Stage 6 — Voices from the Climb (brief §5): "What climbers say."
 *
 * Base camp radio. Each client's words come down as a transmission from the camp they
 * reached: an altitude rail on the left (Camp I → III, the summit above), one quote at
 * a time set large in the accent serif on a panel to the right, with the speaker and
 * the project's headline result. The rail's line climbs to the active camp.
 *
 * - Server-rendered: every entry is in the HTML. Without JS the entries simply stack
 *   and the rail (which needs JS) is hidden.
 * - motion/voices.ts (lazy, like every scene) switches entries: click a camp, or it
 *   advances on its own while the section is on screen. Hover, keyboard focus or the
 *   Pause button stop it (WCAG 2.2.2); under reduced motion it never auto-advances.
 * - The orange stays the Dot's: the Dot perches on the panel's corner (its glow is the
 *   panel's warm light); the rail and progress are ink.
 *
 * Testimonials come from the CMS (published only with the client's permission); each
 * result is the linked project's own headline result, never invented. The camps and
 * altitudes are the page's climbing device, not client facts.
 */
// TODO: real ratings + profile links
const RATINGS = ["Clutch", "Google", "GoodFirms"];

const CAMPS = [
  { camp: "Camp I", alt: "5,900 m" },
  { camp: "Camp II", alt: "6,800 m" },
  { camp: "Camp III", alt: "7,600 m" },
];

/** "−38% time to insight" → value "−38%", label "time to insight". */
function splitResult(r: string | null) {
  if (!r) return null;
  const m = r.match(/^(\S+)\s+(.+)$/);
  return m ? { value: m[1]!, label: m[2]! } : { value: r, label: "" };
}

const pad = (n: number) => String(n).padStart(2, "0");

export async function Voices() {
  const [all, projects] = await Promise.all([getTestimonials(), getProjects()]);
  const testimonials = all.slice(0, CAMPS.length);
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const n = testimonials.length;

  return (
    <section
      id="voices"
      data-stage="6"
      data-scene="voices"
      aria-labelledby="voices-title"
      className="py-[var(--pn-section)]"
    >
      <SceneMotion scene="voices" />
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <RiseHeading id="voices-title" className="max-w-xl text-h2" text="What climbers say." />
          <p className="label text-ink-soft">
            Base camp radio · {n} {n === 1 ? "transmission" : "transmissions"}
          </p>
        </div>

        <div className="voices-radio mt-12 grid gap-6 lg:mt-14 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12">
          {/* The altitude rail: highest camp on top, the summit above it. */}
          <div data-voices-rail="" role="group" aria-label="Choose a camp" className="voices-rail">
            <span aria-hidden className="voices-rail-fill" data-voices-fill="" />
            <span aria-hidden className="voices-summit label">
              <svg viewBox="0 0 20 18" className="w-4">
                <path
                  d="M10 2 18 16H2Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              Summit · 8,848 m
            </span>
            {testimonials.map((t, i) => {
              const c = CAMPS[i]!;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-voices-camp={i}
                  aria-pressed={i === 0}
                  aria-controls={`voices-entry-${i}`}
                  className="voices-camp"
                >
                  <i aria-hidden />
                  <span>
                    <b>{c.camp}</b>
                    <small>
                      {c.alt}
                      {t.company ? ` · ${t.company}` : ""}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>

          {/* The transmission panel. */}
          <div className="voices-air">
            {/* The Dot keeps watch from the panel's corner; the warm light is its glow. */}
            <div className="absolute top-0 right-8 z-10 -translate-y-1/2 lg:right-12">
              <DotActorView
                size="clamp(28px, 3vw, 36px)"
                name="voices"
                priority={30}
                attach="visible"
                attachWithin="[data-stage]"
                interactive
              />
            </div>
            <div className="relative flex items-center justify-between gap-3 border-b border-line/60 pb-3.5">
              <p className="label voices-live text-ink" data-voices-freq="">
                Transmission 01 · {CAMPS[0]!.camp}
              </p>
              <button
                type="button"
                data-voices-pause=""
                aria-pressed="false"
                hidden
                className="voices-pause label rounded-sm text-ink-soft hover:text-ink"
              >
                Pause
              </button>
            </div>

            <div className="voices-stack">
              {testimonials.map((t, i) => {
                const c = CAMPS[i]!;
                const project = t.projectSlug ? bySlug.get(t.projectSlug) : undefined;
                const result = splitResult(project?.headlineResult ?? null);
                return (
                  <figure
                    key={t.id}
                    id={`voices-entry-${i}`}
                    data-voices-entry={i}
                    data-on={i === 0 ? "" : undefined}
                    aria-label={`Transmission ${pad(i + 1)}, ${c.camp}`}
                    className="voices-entry"
                  >
                    <blockquote className="voices-quote">
                      &ldquo;{t.quote ?? <Todo>client quote (with permission)</Todo>}&rdquo;
                    </blockquote>
                    <figcaption className="voices-who">
                      <span className="flex items-center gap-3.5">
                        <span className="relative size-13 shrink-0 overflow-hidden rounded-full border border-line/60 bg-node">
                          {t.photo?.kind === "image" && (
                            <Img src={t.photo.url} alt="" fill sizes="52px" />
                          )}
                        </span>
                        <span>
                          <span className="block text-[1.0625rem] leading-snug font-semibold text-ink">
                            {t.name ?? <Todo>name</Todo>}
                          </span>
                          <span className="block text-sm text-ink-soft">
                            {t.role || t.company ? (
                              [t.role, t.company].filter(Boolean).join(", ")
                            ) : (
                              <Todo>role, company</Todo>
                            )}
                          </span>
                        </span>
                      </span>
                      {result && (
                        <span className="text-right">
                          <span className="block text-[2rem] leading-none font-semibold tracking-[-0.03em] text-ink tabular-nums">
                            {result.value}
                          </span>
                          <span className="text-[0.8125rem] text-ink-soft">{result.label}</span>
                        </span>
                      )}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            <span aria-hidden className="voices-progress">
              <i data-voices-bar="" />
            </span>
          </div>
        </div>

        <div className="label mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-ink-soft">
          <span className="text-ink">Also on record</span>
          {RATINGS.map((r) => (
            <span key={r} className="normal-case">
              {r} <Todo>rating + profile link</Todo>
            </span>
          ))}
        </div>
      </Container>
    </section>
  );
}
