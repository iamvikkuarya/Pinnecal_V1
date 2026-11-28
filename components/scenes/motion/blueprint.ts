"use client";

import { dot } from "@/components/dot/controller";
import { gsap, loadScrollTrigger, refreshScrollTriggers } from "@/lib/motion/gsap";
import type { SceneInit } from "../SceneMotion";

/**
 * Stage 5 choreography. Scrubs a five-part build on the drafting table; at each phase
 * the Dot moves to where the work is happening:
 *   0 sketch    → rough strokes appear
 *   1 wireframe → grey boxes; the dev address appears in the bar
 *   2 design    → the comp: colour and shape blocks for every element
 *   3 code      → an editor docks beside the page (the page makes room); each line
 *                 typed turns its part of the comp into the real page
 *   4 launch    → the editor closes, the address types the live domain, a load bar
 *                 runs, the page goes live with its checks; the Dot plants its flag
 * Desktop: the room pins while it builds. Mobile (lighter, brief §9): no pin — the
 * build plays as the captions scroll beneath the window. Reduced motion: finished state.
 */
export const init: SceneInit = (root, { reduced, desktop }) => {
  if (reduced) return () => {};
  const q = <T extends Element>(s: string) => root.querySelector<T>(s);
  const qa = <T extends Element>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const pin = q<HTMLElement>("[data-bp-pin]");
  const win = q<HTMLElement>("[data-bp-window]");
  const dims = q<HTMLElement>("[data-bp-dims]");
  const page = q<HTMLElement>("[data-bp-page]");
  const sketch = q<SVGElement>("[data-bp-sketch]");
  const code = q<HTMLElement>("[data-bp-code]");
  const live = q<HTMLElement>("[data-bp-live]");
  const load = q<HTMLElement>("[data-bp-load]");
  const urlDev = q<HTMLElement>("[data-bp-url-dev]");
  const urlChars = qa<HTMLElement>("[data-bp-url-char]");
  const checks = qa<HTMLElement>("[data-bp-check]");
  const wires = qa<HTMLElement>("[data-bp-wire]");
  const fills = qa<HTMLElement>("[data-bp-fill]");
  const reals = qa<HTMLElement>("[data-bp-real]");
  const lines = qa<HTMLElement>("[data-bp-line]");
  const sketchRects = qa<SVGElement>("[data-bp-sketch] rect");
  const captions = qa<HTMLElement>("[data-bp-caption]");
  const steps = qa<HTMLElement>("[data-bp-step]");
  if (!pin || !win || !page || !sketch || !code || !live || !load || !urlDev) return () => {};

  let cancelled = false;
  let tl: gsap.core.Timeline | null = null;
  let phase = -1;

  const flag = (on: boolean) => {
    if (dot.activeName === "blueprint" || !on) dot.setAccessory("flag", on);
  };

  const setPhase = (next: number) => {
    if (next === phase) return;
    phase = next;
    captions.forEach((c, i) => c.toggleAttribute("data-dim", i !== next));
    steps.forEach((st, i) => st.toggleAttribute("data-on", i <= next));
    if (next < 4) flag(false);
    if (dot.activeName !== "blueprint") return;
    void dot.goTo(`bp-${next}`).then(() => {
      if (phase === 4 && dot.activeName === "blueprint") {
        flag(true);
        void dot.setState("excited");
      }
    });
  };

  // When the Blueprint Dot takes over mid-build (e.g. after a fast scroll), go straight
  // to where the work is instead of waiting for the next phase change.
  let wasActive = false;
  const unsubscribe = dot.subscribe(() => {
    const active = dot.activeName === "blueprint";
    const takeover = active && !wasActive;
    if (wasActive && !active) dot.setAccessory("flag", false);
    wasActive = active; // before goTo: it notifies subscribers synchronously
    if (takeover && phase >= 0) void dot.goTo(`bp-${phase}`);
  });

  void loadScrollTrigger().then(() => {
    if (cancelled) return;

    // Desktop: compact captions (one at a time) so the pinned room fits the screen.
    if (desktop) root.setAttribute("data-bp-scrub", "");

    // Start from an empty room.
    gsap.set(sketch, { opacity: 1 });
    gsap.set(sketchRects, { opacity: 0 });
    gsap.set(wires, { opacity: 0 });
    gsap.set(fills, { scaleX: 0, opacity: 1 });
    gsap.set(reals, { opacity: 0 });
    gsap.set(lines, { opacity: 0 });
    gsap.set(urlChars, { opacity: 0 });
    gsap.set(urlDev, { opacity: 0 });
    gsap.set(load, { scaleX: 0, opacity: 1 });
    gsap.set(checks, { opacity: 0, y: 4 });
    gsap.set(live, { opacity: 0, scale: 0.6 });

    tl = gsap.timeline({
      defaults: { ease: "power2.out" },
      // Follow what's on screen (the smoothed timeline), not the raw scroll position.
      onUpdate: () => setPhase(Math.min(4, Math.floor((tl?.progress() ?? 0) * 5))),
      // Mobile: the window is sticky; the build follows the captions scrolling beneath it.
      scrollTrigger: desktop
        ? { trigger: pin, start: "top top", end: "+=320%", pin: true, scrub: 0.6 }
        : {
            trigger: root.querySelector("[data-bp-captions]") ?? win,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.6,
          },
    });

    // 3D (desktop): the window (and its dimension lines) starts tilted back in
    // perspective, like a plan on a desk, and turns to face the visitor by the design.
    if (desktop) {
      tl.fromTo(
        dims ? [win, dims] : [win],
        { rotationX: 14, rotationY: -10, transformPerspective: 1600, transformOrigin: "50% 60%" },
        { rotationX: 0, rotationY: 0, duration: 2.2, ease: "power2.inOut" },
        0,
      );
    }

    // 0 sketch
    tl.to(sketchRects, { opacity: 1, duration: 0.7, stagger: 0.03 }, 0)
      // 1 wireframe: boxes, and the dev address in the bar
      .to(wires, { opacity: 1, duration: 0.6, stagger: 0.04 }, 1)
      .to(sketch, { opacity: 0.15, duration: 0.5 }, 1.1)
      .to(urlDev, { opacity: 1, duration: 0.3 }, 1.2)
      // 2 design: the comp
      .to(fills, { scaleX: 1, duration: 0.6, stagger: 0.05, ease: "power3.inOut" }, 2)
      .to(wires, { opacity: 0.25, duration: 0.4 }, 2.4)
      .to(sketch, { opacity: 0, duration: 0.3 }, 2.4)
      // 3 code: the editor docks, the page makes room, each line makes its part real
      .to(page, { scale: 0.58, duration: 0.35, ease: "power3.inOut" }, 3)
      .to(code, { x: 0, duration: 0.35, ease: "power3.out" }, 3);
    lines.forEach((line, i) => {
      const at = 3.3 + i * 0.055;
      tl!.to(line, { opacity: 1, duration: 0.06 }, at);
      const makes = (line.dataset.makes ?? "").split(" ").filter(Boolean).map(Number);
      for (const b of makes) {
        if (reals[b]) tl!.to(reals[b], { opacity: 1, duration: 0.12 }, at + 0.02);
        if (fills[b]) tl!.to(fills[b], { opacity: 0, duration: 0.12 }, at + 0.02);
        if (wires[b]) tl!.to(wires[b], { opacity: 0, duration: 0.12 }, at + 0.02);
      }
    });

    // 4 launch: the editor closes, the live domain types in, the page loads and goes live
    // The editor closes and the page returns quickly, right at the phase change: the
    // Dot leaves the code for its launch spot as they go, so it never sits on either.
    tl.to(code, { x: "101%", duration: 0.12, ease: "power2.in" }, 4)
      .to(page, { scale: 1, duration: 0.15, ease: "power2.inOut" }, 4)
      .to(urlDev, { opacity: 0, duration: 0.1 }, 4.1)
      .to(urlChars, { opacity: 1, duration: 0.02, stagger: 0.02 }, 4.15)
      .to(load, { scaleX: 1, duration: 0.3, ease: "power1.inOut" }, 4.35)
      .to(load, { opacity: 0, duration: 0.1 }, 4.65)
      .to(live, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, 4.65)
      .to(checks, { opacity: 1, y: 0, duration: 0.2, stagger: 0.07 }, 4.7)
      .to(dims ? [win, dims] : [win], { y: -10, duration: 0.4 }, 4.6)
      .to({}, { duration: 0.01 }, 5);

    setPhase(0);
    refreshScrollTriggers();
  });

  return () => {
    cancelled = true;
    unsubscribe();
    tl?.scrollTrigger?.kill();
    tl?.kill();
    dot.setAccessory("flag", false);
    gsap.set(
      [sketch, ...sketchRects, ...wires, ...fills, ...reals, ...lines, ...urlChars, ...checks],
      { clearProps: "all" },
    );
    gsap.set([page, live, load, urlDev, win, ...(dims ? [dims] : [])], { clearProps: "all" });
    gsap.set(code, { x: "101%" });
    captions.forEach((c) => c.removeAttribute("data-dim"));
    steps.forEach((st) => st.removeAttribute("data-on"));
    root.removeAttribute("data-bp-scrub");
  };
};
