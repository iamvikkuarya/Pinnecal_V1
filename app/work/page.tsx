import { Suspense } from "react";
import { PageIntro } from "@/components/layout/PageIntro";
import { Container } from "@/components/ui/Container";
import { WorkGrid, WorkIndex, type FilterGroup } from "@/components/work/WorkIndex";
import { getProjects, platformLabel } from "@/lib/cms";
import { pageMetadata } from "@/lib/seo";
import { services } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Work",
  description: "Peaks conquered — selected websites, apps and brands by Pinnacle Studios.",
  path: "/work",
});

export default async function WorkPage() {
  const projects = await getProjects();

  const used = <T,>(values: T[]) => [...new Set(values)];
  const groups: FilterGroup[] = [
    {
      key: "service" as const,
      label: "Service",
      options: services
        .filter((s) => projects.some((p) => p.services.includes(s.slug)))
        .map((s) => ({ value: s.slug, label: s.name })),
    },
    {
      key: "industry" as const,
      label: "Industry",
      options: used(projects.map((p) => p.industry).filter((v): v is string => !!v)).map((v) => ({
        value: v,
        label: v,
      })),
    },
    {
      key: "platform" as const,
      label: "Platform",
      options: used(projects.flatMap((p) => p.platforms)).map((v) => ({
        value: v,
        label: platformLabel(v),
      })),
    },
  ].filter((g) => g.options.length > 0);

  return (
    <>
      <PageIntro
        eyebrow="Work · the route so far"
        title={
          <>
            Peaks <em className="font-accent font-normal">conquered.</em>
          </>
        }
        intro="Every project is a camp we reached with a client. One route, and the trail keeps going."
      />
      <Container as="section" aria-label="Projects" className="pb-[var(--pn-section)]">
        {/* Filters read the URL; the server render shows everything (and works without JS). */}
        <Suspense fallback={<WorkGrid projects={projects} />}>
          <WorkIndex projects={projects} groups={groups} />
        </Suspense>
      </Container>
    </>
  );
}
