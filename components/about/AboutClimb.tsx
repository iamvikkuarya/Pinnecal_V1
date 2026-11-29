import { Fragment, type ReactNode } from "react";
import { Img } from "@/components/cms/Img";
import { DotActorView } from "@/components/dot/DotActorView";
import { SceneMotion } from "@/components/scenes/SceneMotion";
import { Todo } from "@/components/ui/Todo";
import type { TeamMember } from "@/lib/cms/types";

export type Beat = { kicker: string; text: string; sub?: string };

/** "*word*" → the accent italic. */
function rich(text: string): ReactNode {
  return text.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={i} className="font-accent font-normal">
        {part.slice(1, -1)}
      </em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

/**
 * /about — the climb (motion: components/scenes/motion/about.ts).
 *
 * Desktop with the motion module (data-climb-on): one pinned scene scrolled from night to
 * sunrise. The home page's line-work mountain under the stars; the team as headlamps
 * roped behind the Dot climb the route. Captions tell the story; each guide is
 * introduced in turn (a card beside the scene, a thin line to their lamp); the rules
 * come up near the top; at the summit the Dot lifts off and becomes the sun.
 *
 * Without it (no JS, below desktop): the same content as a night section that reads top
 * to bottom: the title, the story, the team, the rules.
 *
 * Timing: each caption shows for [data-at, data-to) of the scene's scroll progress.
 */
export function AboutClimb({
  team,
  story,
  later,
  summit,
  values,
}: {
  team: TeamMember[];
  story: Beat[] | null;
  later: Beat | null;
  summit: Beat | null;
  values: readonly { title: string; text: string }[];
}) {
  const n = team.length;
  const teamFrom = 0.25;
  const teamTo = 0.62;
  const step = (teamTo - teamFrom) / Math.max(1, n);
  const ruleFrom = 0.64;
  const ruleStep = 0.2 / Math.max(1, values.length);

  return (
    <section
      data-scene="about"
      data-night-top=""
      aria-label="Our story"
      className="about-climb theme-night -mt-[var(--pn-header-h)]"
    >
      <SceneMotion scene="about" />
      <div className="about-stage">
        <canvas data-about-canvas="" aria-hidden className="about-canvas" />
        <div data-about-dot="" aria-hidden className="about-dot">
          <DotActorView size="26px" name="about" priority={30} attach="visible" interactive />
        </div>

        <div className="about-caps mx-auto w-full max-w-[calc(var(--pn-max)+2*var(--pn-gutter))] px-[var(--pn-gutter)]">
          <div data-at="0" data-to="0.07" className="about-cap">
            <p className="label text-ink-soft">About · the guides</p>
            <h1 className="about-cap-huge">
              The <em className="font-accent font-normal">guides.</em>
            </h1>
            <p className="about-cap-sub">
              {WORDS[n] ?? n} guides on one rope, with the Dot out in front. It&rsquo;s dark at the
              trailhead. Scroll to climb with us.
            </p>
          </div>

          {(story ?? [null, null]).map((b, i) => (
            <div
              key={i}
              data-at={0.08 + i * 0.077}
              data-to={0.08 + (i + 1) * 0.077}
              className="about-cap"
            >
              <p className="label text-ink-soft">{b?.kicker ?? <Todo>story beat</Todo>}</p>
              <p className="about-cap-title">
                {b ? rich(b.text) : <Todo>origin story, one line</Todo>}
              </p>
            </div>
          ))}

          <div data-at={teamFrom - 0.01} data-to={teamTo} className="about-cap">
            <p className="label text-ink-soft">The rope team</p>
            <h2 className="about-cap-title">Meet the guides.</h2>
            <p className="about-cap-sub">Each lamp on the mountain is one of us.</p>
          </div>

          {values.map((v, i) => (
            <div
              key={v.title}
              data-at={ruleFrom + i * ruleStep}
              data-to={ruleFrom + (i + 1) * ruleStep}
              className="about-cap"
            >
              <p className="label text-ink-soft">
                Rule {String(i + 1).padStart(2, "0")} of the rope
              </p>
              <h3 className="about-cap-title">{v.title}</h3>
              <p className="about-cap-sub">{v.text}</p>
            </div>
          ))}

          <div data-at="0.845" data-to="0.9" className="about-cap">
            <p className="label text-ink-soft">{later?.kicker ?? <Todo>where we are now</Todo>}</p>
            <p className="about-cap-title">{later ? rich(later.text) : <Todo>one line</Todo>}</p>
          </div>

          <div data-at="0.935" data-to="1.01" className="about-cap about-cap-day">
            <p className="label text-ink-soft">{summit?.kicker ?? "Why we climb"}</p>
            <p className="about-cap-title">{summit ? rich(summit.text) : <Todo>mission</Todo>}</p>
            {summit?.sub && <p className="about-cap-sub">{summit.sub}</p>}
          </div>
        </div>

        <ul
          className="about-guides mx-auto w-full max-w-[calc(var(--pn-max)+2*var(--pn-gutter))] px-[var(--pn-gutter)]"
          aria-label="The team"
        >
          {team.map((m, i) => (
            <li
              key={m.id}
              data-guide=""
              data-at={teamFrom + i * step}
              data-to={teamFrom + (i + 1) * step}
              className="about-guide"
            >
              <span className="about-guide-photo">
                {m.photo?.kind === "image" ? (
                  <Img src={m.photo.url} alt="" fill sizes="68px" />
                ) : (
                  <span className="grid h-full place-items-center text-lg font-semibold tracking-[-0.02em]">
                    {(m.name ?? "")
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                )}
              </span>
              <span>
                <span className="block text-[1.0625rem] leading-tight font-bold">
                  {m.name ?? <Todo>name</Todo>}
                </span>
                <span className="block text-[0.8125rem] text-ink-soft">
                  {m.role ?? <Todo>role</Todo>}
                </span>
              </span>
              {m.funFact && <span className="about-guide-fact">{m.funFact}</span>}
            </li>
          ))}
        </ul>

        <span aria-hidden data-about-cue="" className="about-cue label text-ink-soft">
          Scroll ↓
        </span>
      </div>
    </section>
  );
}
