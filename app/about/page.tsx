import { AboutClimb } from "@/components/about/AboutClimb";
import { MediaFrame } from "@/components/cms/MediaFrame";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Container } from "@/components/ui/Container";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { Todo } from "@/components/ui/Todo";
import { values } from "@/content/studio";
import { getTeam } from "@/lib/cms";
import { demo } from "@/lib/demo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: "The Guides — the story, values and people behind Pinnacle Studios.",
  path: "/about",
});

/**
 * About — The Guides (brief §6). Opens with the climb (AboutClimb.tsx): night to sunrise,
 * the story, the team and the rules told on the way up. Then, in daylight: the summit
 * register (milestones), base camp (studio photos) and a line to careers. New projects
 * are the footer's job. Awards, press & partners: hidden until there's something real.
 * Real story, people and numbers are TODO (never invented).
 */
export default async function AboutPage() {
  const team = await getTeam();

  return (
    <>
      <AboutClimb
        team={team}
        story={demo?.storyBeats ?? null}
        later={demo?.storyLater ?? null}
        summit={demo?.summitLine ?? null}
        values={values}
      />

      <Container as="section" aria-labelledby="register" className="pt-24 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="register" className="text-h2">
            Summit <em className="font-accent font-normal">register.</em>
          </h2>
          <p className="max-w-sm text-ink-soft">
            The logbook at the top of a climb. We sign it every time we reach somewhere new.
          </p>
        </div>
        <DraftNotice what="values and story" />
        <div className="about-register mt-10">
          <div className="flex justify-between gap-4 border-b-[1.5px] border-ink pb-3.5">
            <span className="label text-ink-soft">Pinnacle Studios · summit register</span>
            <span className="label text-ink-soft">Vol. 1</span>
          </div>
          <ol>
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <span className="font-bold tracking-[0.04em] tabular-nums">
                  {demo?.milestones[i]?.year ?? <Todo>year</Todo>}
                </span>
                <span className="about-register-entry">
                  {demo?.milestones[i]?.text ?? <Todo>milestone (real numbers only)</Todo>}
                </span>
                <span className="about-register-sig">{i ? "the rope team" : "the founders"}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>

      <Container as="section" aria-labelledby="camp" className="pb-16">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="camp" className="text-h2">
            Base <em className="font-accent font-normal">camp.</em>
          </h2>
          <p className="max-w-sm text-ink-soft">Where the climbs get planned.</p>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li key={i}>
              {demo ? (
                <MediaFrame
                  media={demo.studioPhotos[i]!}
                  ratio="4 / 3"
                  sizes="(min-width: 768px) 25vw, 50vw"
                />
              ) : (
                <div className="grid aspect-[4/3] place-items-center rounded-md border border-dashed border-line bg-surface p-6 text-center">
                  <Todo>studio photo</Todo>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Container>

      <Container as="section" aria-label="Careers" className="pb-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t-[1.5px] border-ink pt-6">
          <p className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold tracking-[-0.03em]">
            Want to guide with us?
          </p>
          <TransitionLink href="/careers" className="link-trail rounded-sm text-lg font-semibold">
            See careers{" "}
            <span aria-hidden className="link-arrow">
              →
            </span>
          </TransitionLink>
        </div>
      </Container>
    </>
  );
}
