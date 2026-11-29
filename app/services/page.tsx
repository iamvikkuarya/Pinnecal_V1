import { PageIntro } from "@/components/layout/PageIntro";
import { TransitionLink } from "@/components/motion/PageTransition";
import { Signpost } from "@/components/services/Signpost";
import { Container } from "@/components/ui/Container";
import { engagementModels } from "@/content/studio";
import { getProjects, getServices } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "The Climb — web design and development, web apps, mobile apps, product design, e-commerce, branding and care plans.",
  path: "/services",
});

/**
 * Services — choose your route: a line-art trail signpost, one board per service, with a
 * route card showing what each leads to (Signpost.tsx); then one slim strip of facts.
 */
export default async function ServicesPage() {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  // Terrain we know: the industries of the real case studies.
  const terrain = [...new Set(projects.map((p) => p.industry).filter((v): v is string => !!v))];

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
      />

      <Container as="section" aria-label="All services" className="pb-16">
        <Signpost services={services} projects={projects} />
      </Container>

      {/* Before you set off: how you travel, the terrain we know, and an open door. */}
      <Container as="section" aria-label="Before you set off" className="pb-[var(--pn-section)]">
        <div className="services-facts">
          <div>
            <p className="label text-ink-soft">How you travel</p>
            <h2 className="services-facts-h">Pick the way you’d like to work.</h2>
            <ul className="flex flex-wrap gap-2">
              {engagementModels.map((m) => (
                <li key={m.title}>
                  <span className="services-chip" tabIndex={0} data-tip={m.text}>
                    {m.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {terrain.length > 0 && (
            <div>
              <p className="label text-ink-soft">Terrain we know</p>
              <h2 className="services-facts-h">Where we’ve already climbed.</h2>
              <ul className="flex flex-wrap gap-2">
                {terrain.map((t) => (
                  <li key={t}>
                    <TransitionLink
                      href={`/work?industry=${encodeURIComponent(t)}`}
                      className="services-chip"
                    >
                      {t}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="label text-ink-soft">New terrain?</p>
            <h2 className="services-facts-h">It doesn’t scare us.</h2>
            <p className="text-[0.9625rem] text-ink-soft">
              Tell us where you’re headed and we’ll plan the route with you.
            </p>
            <TransitionLink href="/contact" className="link-trail mt-1 font-semibold text-ink">
              Tell us yours{" "}
              <span aria-hidden className="link-arrow">
                →
              </span>
            </TransitionLink>
          </div>
        </div>
      </Container>
    </>
  );
}
