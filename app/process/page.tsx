import { PageIntro } from "@/components/layout/PageIntro";
import { type Camp, ProcessRoute } from "@/components/process/ProcessRoute";
import { Container } from "@/components/ui/Container";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { Todo } from "@/components/ui/Todo";
import { collaborationTools, communicationPromise, processPhases } from "@/content/studio";
import { demo } from "@/lib/demo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Process",
  description:
    "How we climb — Discover, Strategy, Design, Build, Test, Launch, Grow. What happens, what you get and how you’re involved.",
  path: "/process",
});

/** Sums "1–2 weeks" / "1 week" durations into a range ("11–21 weeks"); null if any is missing. */
function weeksToLaunch(durations: (string | undefined)[]) {
  let lo = 0;
  let hi = 0;
  for (const d of durations) {
    const m = d?.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*week/);
    if (!m) return null;
    lo += Number(m[1]);
    hi += Number(m[2] ?? m[1]);
  }
  return lo === hi ? `${lo} weeks` : `${lo}–${hi} weeks`;
}

/** Process — How we climb: one route up the mountain, seven camps (ProcessRoute.tsx). */
export default function ProcessPage() {
  const durations = demo?.processDurations;
  const camps: Camp[] = processPhases.map((p) => ({
    id: p.id,
    name: p.name,
    duration: durations?.[p.name] ?? <Todo>typical duration</Todo>,
    durationText: durations?.[p.name] ?? "",
    what: p.what,
    get: p.get,
    you: p.you,
    pack: p.pack,
  }));
  const last = processPhases[processPhases.length - 1]!;
  const toLaunch = weeksToLaunch(processPhases.slice(0, -1).map((p) => durations?.[p.name]));
  const facts = [
    { label: "Camps", value: String(processPhases.length) },
    toLaunch && { label: "Base to launch", value: toLaunch },
    durations?.[last.name] && { label: "After launch", value: durations[last.name]! },
    { label: "Your guide", value: "One project manager" },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <PageIntro
        eyebrow="Process · the itinerary"
        title={
          <>
            How we <em className="font-accent font-normal">climb.</em>
          </>
        }
        intro="One route, seven camps, from first conversation to the summit and beyond. Each camp says what happens, what you leave with and what to bring."
      >
        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t-[1.5px] border-ink pt-5 tabular-nums">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="label text-ink-soft">{f.label}</dt>
              <dd className="mt-1 text-xl font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
        <DraftNotice what="process copy and durations" />
      </PageIntro>

      <Container as="section" aria-label="The seven camps" className="pb-24">
        <ProcessRoute camps={camps} />
      </Container>

      <Container as="section" aria-labelledby="promise" className="pb-8">
        <div className="grid gap-10 border-t-[1.5px] border-ink pt-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
          <h2 id="promise" className="text-h3">
            On belay the whole way
          </h2>
          <div className="grid gap-10">
            <ul className="grid gap-8 md:grid-cols-3">
              {communicationPromise.map((c) => (
                <li key={c.title}>
                  <h3 className="text-lg font-semibold">{c.title}</h3>
                  <p className="mt-2 text-ink-soft">{c.text}</p>
                </li>
              ))}
            </ul>
            <p className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-ink-soft">
              <span className="label">We work in</span>
              {collaborationTools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
          </div>
        </div>
      </Container>
    </>
  );
}
