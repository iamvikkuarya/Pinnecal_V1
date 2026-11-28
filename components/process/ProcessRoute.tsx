import type { ReactNode } from "react";
import { DotActorView } from "@/components/dot/DotActorView";
import { SceneMotion } from "@/components/scenes/SceneMotion";

export type Camp = {
  id: string;
  name: string;
  duration: ReactNode;
  /** Plain duration for the climb panel ("" when it's still a TODO). */
  durationText: string;
  what: string;
  get: string;
  you: string;
  pack: readonly string[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * /process — the itinerary (motion: components/scenes/motion/process.ts).
 *
 * Right: one entry per camp. Each is a <details>: the line shows the camp, its duration
 * and what happens; open it for what you get, how you're involved and what to pack (a
 * checklist; ticks are kept in this browser only). The first camp starts open.
 *
 * Left, desktop with JS: the home page's line-work mountain with one route spiralling up
 * it and the seven camps on the route. As you read down the itinerary the Dot climbs the
 * route and the mountain turns to keep it on the face toward you. Below it: the camp
 * you're at, buttons to jump to any camp, and the packing count.
 *
 * Without JS, and below desktop: the entries alone (the climb panel stays hidden).
 */
export function ProcessRoute({ camps }: { camps: Camp[] }) {
  return (
    <div data-scene="process" className="process-route">
      <SceneMotion scene="process" />

      <aside data-climb-panel="" aria-label="The climb" className="process-climb">
        <div data-climb-scene="" className="process-climb-scene">
          <canvas data-climb-canvas="" aria-hidden />
          <div data-climb-walker="" aria-hidden className="process-climb-walker">
            <DotActorView size="26px" name="process" priority={30} attach="visible" interactive />
          </div>
        </div>
        <div className="process-climb-now">
          <p>
            <span data-climb-num="" className="label text-ink-soft">
              Camp 01 of {pad(camps.length)}
            </span>
            <strong
              data-climb-name=""
              className="block text-[1.375rem] font-semibold tracking-[-0.01em]"
            >
              {camps[0]?.name}
            </strong>
          </p>
          <span data-climb-dur="" className="label text-ink-soft">
            {camps[0]?.durationText}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to a camp">
          {camps.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-climb-jump={c.id}
              aria-label={`${pad(i + 1)} ${c.name}`}
              className="process-jump"
            >
              {pad(i + 1)}
            </button>
          ))}
        </div>
        <p data-pack-total="" className="text-sm text-ink-soft tabular-nums" />
      </aside>

      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-4 border-b-[1.5px] border-ink pb-3.5">
          <span className="label text-ink-soft">Itinerary</span>
          <button
            type="button"
            data-open-all=""
            hidden
            className="link-trail rounded-sm font-medium"
          >
            Open all camps
          </button>
        </div>

        <ol>
          {camps.map((c, i) => (
            <li key={c.id}>
              <details id={c.id} data-camp="" open={i === 0} className="process-camp">
                <summary>
                  <span className="process-camp-meta label text-ink-soft">
                    <span>Camp {pad(i + 1)}</span>
                    <span>{c.duration}</span>
                  </span>
                  <h2 className="text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.05]">{c.name}</h2>
                  <span className="process-camp-what text-ink-soft">{c.what}</span>
                  <span aria-hidden className="process-camp-plus" />
                </summary>
                <div className="process-camp-body">
                  <div>
                    <h3 className="label text-ink-soft">What you get</h3>
                    <p className="mt-1.5">{c.get}</p>
                  </div>
                  <div>
                    <h3 className="label text-ink-soft">How you’re involved</h3>
                    <p className="mt-1.5">{c.you}</p>
                  </div>
                  <fieldset className="process-pack">
                    <legend className="sr-only">What to pack for {c.name}</legend>
                    <div className="flex items-baseline justify-between gap-4" aria-hidden>
                      <span className="label text-ink-soft">What to pack</span>
                      <span data-pack-count={c.id} className="label text-ink-soft tabular-nums" />
                    </div>
                    <ul>
                      {c.pack.map((item, k) => (
                        <li key={item}>
                          <label>
                            <input
                              type="checkbox"
                              data-pack={`${c.id}-${k}`}
                              data-pack-camp={c.id}
                            />
                            <span>{item}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                </div>
              </details>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-10">
          <p className="text-xl font-semibold">Summit, then the next peak.</p>
          <p className="text-ink-soft">Grow keeps going for as long as you want to climb.</p>
        </div>
      </div>
    </div>
  );
}
