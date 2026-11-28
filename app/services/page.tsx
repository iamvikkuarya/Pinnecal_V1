import { PageIntro } from "@/components/layout/PageIntro";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Signpost } from "@/components/services/Signpost";
import { Container } from "@/components/ui/Container";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { Todo } from "@/components/ui/Todo";
import { engagementModels, industries } from "@/content/studio";
import { getServices } from "@/lib/cms";
import { demo } from "@/lib/demo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "The Climb — web design and development, web apps, mobile apps, product design, e-commerce, branding and care plans.",
  path: "/services",
});

/** Services — choose your route: a trail signpost, one board per service (Signpost.tsx). */
const shownIndustries = industries.length ? industries : (demo?.industries ?? []);

export default async function ServicesPage() {
  const services = await getServices();
  const draft = services.some((s) => s.draft);

  return (
    <>
      <PageIntro
        eyebrow="Services · choose your route"
        title={
          <>
            Every route <em className="font-accent font-normal">to the top.</em>
          </>
        }
        intro="Seven ways up, one studio. Point at a sign to see where it leads, or tell us where you want to go and we’ll plan the climb."
      >
        {draft && <DraftNotice what="service copy" />}
      </PageIntro>

      <Container as="section" aria-label="All services" className="pb-[var(--pn-section)]">
        <Signpost services={services} />
      </Container>

      {/* Before you set off: everything else a visitor weighs, on one trailhead notice
          board in the signpost's wood — how you travel and the terrain we know.
          (The capabilities deck returns here once the PDF exists: DeckRequest.tsx.) */}
      <Container as="section" aria-labelledby="trailhead-title" className="pb-[var(--pn-section)]">
        <div className="trailhead-board">
          <p id="trailhead-title" className="trailhead-head label">
            Before you set off
          </p>
          <div className="grid gap-10 p-[clamp(1.5rem,3vw,2.5rem)] lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="text-xl tracking-[-0.01em]">How you travel</h2>
              <ul className="mt-4 space-y-4">
                {engagementModels.map((m) => (
                  <li key={m.title}>
                    <p className="font-semibold">{m.title}</p>
                    <p className="text-[0.9375rem] text-ink-soft">{m.text}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-accent text-xl italic">
                Projects from {demo?.projectsFrom ?? <Todo>“from ₹X / $X” — pricing decision</Todo>}
              </p>
            </div>
            <div className="lg:col-span-5 lg:border-l lg:border-line/60 lg:pl-10">
              <h2 id="industries" className="text-xl tracking-[-0.01em]">
                Terrain we know
              </h2>
              {shownIndustries.length ? (
                <p className="mt-4 text-[1.0625rem] leading-relaxed">
                  {shownIndustries.join(" · ")}
                </p>
              ) : (
                <p className="mt-4">
                  <Todo>industries served</Todo>
                </p>
              )}
              <p className="mt-3 text-[0.9375rem] text-ink-soft">New terrain doesn’t scare us.</p>
              <TransitionLink href="/contact" className="trailhead-cta mt-5">
                Tell us yours{" "}
                <span aria-hidden className="link-arrow">
                  →
                </span>
              </TransitionLink>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
