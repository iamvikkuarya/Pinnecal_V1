"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { MediaFrame } from "@/components/cms/MediaFrame";
import { DotActorView } from "@/components/dot/DotActorView";
import { DotIllustration } from "@/components/dot/DotIllustration";
import { TransitionLink } from "@/components/motion/PageTransition";
import { SceneMotion } from "@/components/scenes/SceneMotion";
import { Todo } from "@/components/ui/Todo";
import type { Project } from "@/lib/cms/types";
import { cn } from "@/lib/cn";
import { gsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { services } from "@/lib/site";

/**
 * Work — the route so far. Every project is an equal camp on one trail, newest first
 * (Camp 01 at the top): no heights, no ranking. A winding footpath runs down the left
 * of the list; the Dot walks it as you scroll and each camp it reaches fills in.
 * Hover a project and its camp lights up; click a camp to jump to its project.
 *
 * The rows are server-rendered links. The trail itself (path, camps, the walk) is drawn
 * by components/scenes/motion/work.ts, loaded lazily like every scene; without it the
 * trail column shows a plain dashed line.
 *
 * Filters by service, industry and platform (/work?service=…&industry=…&platform=…);
 * the Dot hops to the chosen filter while the filters are on screen.
 */
export type FilterGroup = {
  key: "service" | "industry" | "platform";
  label: string;
  options: { value: string; label: string }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

export function WorkGrid({ projects }: { projects: Project[] }) {
  return (
    <div
      data-scene="work"
      data-trail-list=""
      className="work-trail relative grid grid-cols-[3.5rem_minmax(0,1fr)] lg:grid-cols-[6rem_minmax(0,1fr)]"
    >
      <SceneMotion scene="work" />
      {/* The trail column: drawn by motion/work.ts (dashed line until then). */}
      <div data-trail="" aria-hidden className="work-trail-col relative">
        <div data-trail-walker="" className="work-trail-walker">
          <DotActorView size="30px" name="work-trail" priority={25} attach="visible" interactive />
        </div>
      </div>

      <ol className="min-w-0">
        {projects.map((p, i) => {
          const tags = p.services
            .map((slug) => services.find((x) => x.slug === slug)?.name)
            .filter(Boolean);
          return (
            <li
              key={p.slug}
              id={p.slug}
              data-trail-row={i}
              className="scroll-mt-28 border-t border-line/50"
            >
              <TransitionLink
                href={`/work/${p.slug}`}
                dive
                data-dot-curious=""
                data-project={p.slug}
                className="work-row group grid gap-6 py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14 lg:py-11"
              >
                <div className="flex min-w-0 flex-col gap-6">
                  <div>
                    <p className="label text-ink-soft">
                      Camp {pad(i + 1)}
                      {p.year ? ` · ${p.year}` : ""}
                    </p>
                    <h2 className="mt-3 text-[clamp(1.625rem,1.1rem+1.5vw,2.5rem)] leading-[1.06] tracking-[-0.03em]">
                      {p.placeholder ? <Todo>{p.title.replace(/^TODO:\s*/, "")}</Todo> : p.title}
                    </h2>
                    <p className="mt-2.5 text-ink-soft">
                      {p.client ?? <Todo>client</Todo>}
                      {p.industry ? ` · ${p.industry}` : ""}
                    </p>
                    {tags.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {tags.map((t) => (
                          <li
                            key={t}
                            className="rounded-full border border-line/70 px-3 py-0.5 text-[0.8125rem] text-ink-soft"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-end justify-between gap-6 border-t border-line/50 pt-4 lg:mt-auto">
                    <p className="text-[clamp(1.25rem,1.05rem+0.6vw,1.625rem)] leading-tight font-semibold tracking-[-0.02em]">
                      {p.headlineResult ?? <Todo>headline result</Todo>}
                    </p>
                    <span className="link-trail label shrink-0 text-ink">
                      View expedition{" "}
                      <span aria-hidden className="link-arrow">
                        →
                      </span>
                    </span>
                  </div>
                </div>
                <div className="work-row-media self-start overflow-hidden rounded-[10px]">
                  <MediaFrame
                    media={p.preview ?? p.hero}
                    ratio="16 / 10"
                    hoverVideo
                    variant={i}
                    sizes="(min-width: 1024px) 26rem, 100vw"
                  />
                </div>
              </TransitionLink>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function WorkIndex({ projects, groups }: { projects: Project[]; groups: FilterGroup[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const active = {
    service: params.get("service"),
    industry: params.get("industry"),
    platform: params.get("platform"),
  };
  const shown = projects.filter(
    (p) =>
      (!active.service || p.services.includes(active.service)) &&
      (!active.industry || p.industry === active.industry) &&
      (!active.platform || p.platforms.includes(active.platform)),
  );
  const anyActive = Object.values(active).some(Boolean);

  const href = (key: FilterGroup["key"], value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value && active[key] !== value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  // The Dot hops onto the most recently chosen filter (or "All").
  const bar = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const key = `${active.service}|${active.industry}|${active.platform}`;
  useEffect(() => {
    const host = bar.current;
    const r = rider.current;
    if (!host || !r) return;
    const activeChips = host.querySelectorAll<HTMLElement>("[data-filter-active='true']");
    const target =
      activeChips[activeChips.length - 1] ?? host.querySelector<HTMLElement>("[data-filter-all]");
    if (!target) return;
    const place = (instant: boolean) => {
      const t = target.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      const x = t.left - b.left + t.width / 2 - r.offsetWidth / 2;
      const y = t.top - b.top - r.offsetHeight * 0.9;
      gsap.killTweensOf(r);
      if (instant || !placed.current || prefersReducedMotion()) {
        gsap.set(r, { x, y, opacity: 1 });
        placed.current = true;
        return;
      }
      const peak = Math.min(Number(gsap.getProperty(r, "y")), y) - 30;
      gsap.to(r, { x, duration: 0.5, ease: "power1.inOut" });
      gsap.to(r, {
        keyframes: [
          { y: peak, duration: 0.25, ease: "power2.out" },
          { y, duration: 0.25, ease: "power2.in" },
        ],
      });
    };
    place(false);
    const onResize = () => place(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [key]);

  return (
    <>
      <div ref={bar} className="relative border-y border-line/50 pt-10 pb-5">
        <div ref={rider} className="pointer-events-none absolute top-0 left-0 z-10 opacity-0">
          <DotActorView size="26px" name="work-filter" priority={30} attach="visible" interactive />
        </div>
        <nav aria-label="Filter projects" className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={pathname}
              scroll={false}
              data-filter-all=""
              aria-current={!anyActive ? "true" : undefined}
              className={chip(!anyActive)}
            >
              All work
            </Link>
          </div>
          {groups.map((g) => (
            <div key={g.key} className="flex flex-wrap items-center gap-1.5">
              <span className="label mr-1.5 text-ink-soft">{g.label}</span>
              {g.options.map((o) => {
                const on = active[g.key] === o.value;
                return (
                  <Link
                    key={o.value}
                    href={href(g.key, o.value)}
                    scroll={false}
                    replace
                    data-filter-active={on ? "true" : undefined}
                    aria-current={on ? "true" : undefined}
                    className={chip(on)}
                  >
                    {o.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <p role="status" aria-live="polite" className="label mt-8 text-ink-soft">
        {shown.length} {shown.length === 1 ? "camp" : "camps"}
        {anyActive ? " on this trail" : " on the route so far"}
      </p>

      <div className="mt-4">
        {shown.length ? (
          <WorkGrid key={key} projects={shown} />
        ) : (
          <div className="flex flex-col items-start gap-6 rounded-md border border-dashed border-line p-10">
            <DotIllustration pose="lost" id="work-empty" />
            <p className="font-display text-h3">No camps on this trail yet.</p>
            <Link href={pathname} scroll={false} className="underline underline-offset-4">
              Show all work
            </Link>
          </div>
        )}
      </div>

      {/* The route continues: the next camp is the visitor's. */}
      <p className="label mt-10 pl-14 text-ink-soft lg:pl-24">
        Camp {pad(shown.length + 1)} ·{" "}
        <em className="font-accent text-lg tracking-normal text-ink normal-case">your project</em>{" "}
        <TransitionLink href="/contact" className="link-trail ml-1 text-ink">
          Start a project{" "}
          <span aria-hidden className="link-arrow">
            →
          </span>
        </TransitionLink>
      </p>
    </>
  );
}

const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 items-center rounded-full border px-3 text-[0.8125rem] transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none",
    on ? "border-ink bg-ink text-bg" : "border-line/70 text-ink hover:border-ink",
  );
