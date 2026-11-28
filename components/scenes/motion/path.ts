"use client";

import { gsap, loadScrollTrigger, refreshScrollTriggers } from "@/lib/motion/gsap";
import type { SceneInit } from "../SceneMotion";

/**
 * Stage 2 (and the inner-page <Trail>): "every peak starts with a path".
 *
 * A map-style footpath with switchbacks draws itself as you scroll, and the Dot walks
 * it. Each switchback turns toward the statement beside it ([data-path-stop]), and a
 * waymark ([data-path-mark]) pops in there as the Dot passes. On the home page the path
 * ends at a summit on a little contour map ([data-path-peak]); the Dot takes the
 * summit marker's place when it arrives.
 *
 * Steady motion: the Dot is placed by HEIGHT, not by distance along the curve. It sits
 * exactly at the middle of the screen and only drifts sideways as the path turns. (By
 * distance, a curve stretched into a tall lane made it race on straights and stall on
 * bends: the jiggle.)
 *
 * Crisp lines: the path is rebuilt in real pixels for the lane's size on every refresh,
 * so nothing is stretched and the dashes stay even. (The server-rendered path, kept for
 * no-JS, is a stretched fallback.)
 *
 * The "draw" is a transform-only reveal: the clip box slides up while the svg inside
 * slides down by the same amount, so exactly the part above the Dot shows (DECISIONS #51).
 * Reduced motion: the whole path is drawn, every waymark is set, the Dot rests at the end.
 */
export const init: SceneInit = (root, { reduced }) => {
  const lane = root.querySelector<HTMLElement>("[data-path-lane]");
  const clip = root.querySelector<HTMLElement>("[data-path-clip]");
  const svg = root.querySelector<SVGSVGElement>("[data-path-svg]");
  const trail = root.querySelector<SVGPathElement>("[data-path-trail]");
  const rider = root.querySelector<HTMLElement>("[data-path-dot]");
  if (!lane || !clip || !svg || !trail || !rider) return () => {};
  const stops = Array.from(root.querySelectorAll<HTMLElement>("[data-path-stop]"));
  const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-path-mark]"));
  const peak = root.querySelector<HTMLElement>("[data-path-peak]");
  const fallback = { d: trail.getAttribute("d"), viewBox: svg.getAttribute("viewBox") };

  // Lane geometry, measured once per refresh, so a scroll frame reads no layout.
  let box = { left: 0, top: 0, width: 1, height: 1 };
  let knots: { x: number; y: number }[] = [];

  const measure = () => {
    // Undo the reveal's own shift so the box is where the trail really is.
    const shift = ((Number(gsap.getProperty(clip, "yPercent")) || 0) / 100) * clip.offsetHeight;
    const c = clip.getBoundingClientRect();
    const base = lane.getBoundingClientRect();
    box = {
      left: c.left - base.left,
      top: c.top - shift - base.top,
      width: c.width,
      height: c.height,
    };

    const { width: w, height: h } = box;
    const mid = w / 2;
    const swing = w * 0.34;
    const laneMid = box.left + mid;
    // Switchbacks at each statement, leaning toward it. offsetTop ignores the statements'
    // own reveal transforms. If every statement is on the same side (the narrow mobile
    // lane), alternate instead so the path still zigzags.
    let turns = stops.map((s) => ({
      y: s.offsetTop + s.offsetHeight / 2 - box.top,
      side: Math.sign(s.offsetLeft + s.offsetWidth / 2 - laneMid) || 1,
    }));
    if (turns.length && turns.every((t) => t.side === turns[0]!.side))
      turns = turns.map((t, i) => ({ ...t, side: i % 2 ? 1 : -1 }));
    if (!turns.length)
      turns = [0.25, 0.5, 0.75].map((p, i) => ({ y: h * p, side: i % 2 ? 1 : -1 }));

    knots = [
      { x: mid, y: 0 },
      ...turns.filter((t) => t.y > 0 && t.y < h).map((t) => ({ x: mid + t.side * swing, y: t.y })),
      { x: mid, y: h },
    ];

    // The path in real pixels: straight-ish runs with tight turns (a switchback, not a wave).
    let d = "";
    for (let y = 0; y <= h; y += 4) d += `${d ? "L" : "M"}${xAt(y).toFixed(1)} ${y}`;
    d += `L${xAt(h).toFixed(1)} ${h}`;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    trail.setAttribute("d", d);

    marks.forEach((m, i) => {
      const k = knots[i + 1];
      if (!k || i + 1 >= knots.length - 1) return void gsap.set(m, { autoAlpha: 0 });
      gsap.set(m, { x: box.left + k.x, y: box.top + k.y, autoAlpha: 1 });
    });
  };

  /** The path's x at height y (inside the lane box). */
  function xAt(y: number) {
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[i]!;
      const b = knots[i + 1]!;
      if (y <= b.y || i === knots.length - 2) {
        const t = Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)));
        // Mostly straight, eased only near the turns.
        const e = 0.45 * t + 0.55 * t * t * (3 - 2 * t);
        return a.x + (b.x - a.x) * e;
      }
    }
    return box.width / 2;
  }

  let lastPeak = -1;
  /** Put the Dot on the path at progress t (0 = top, 1 = bottom) and reveal the path down to it. */
  const place = (t: number, reveal = true) => {
    const p = Math.min(1, Math.max(0, t));
    const y = p * box.height;
    gsap.set(rider, { x: box.left + xAt(y), y: box.top + y });
    if (reveal) {
      const hidden = (1 - p) * 100; // % of the path below the Dot
      gsap.set(clip, { yPercent: -hidden });
      gsap.set(svg, { yPercent: hidden });
    }
    marks.forEach((m, i) => {
      const k = knots[i + 1];
      m.toggleAttribute("data-on", !!k && y >= k.y - 1);
    });
    if (peak) {
      // The summit comes into view over the last stretch; the Dot takes its place at the end.
      const o = Math.round(Math.min(1, Math.max(0, (p - 0.55) / 0.35)) * 100) / 100;
      if (o !== lastPeak) {
        lastPeak = o;
        peak.style.opacity = String(o);
      }
      peak.toggleAttribute("data-reached", p >= 0.995);
    }
  };

  const restore = () => {
    if (fallback.d) trail.setAttribute("d", fallback.d);
    if (fallback.viewBox) svg.setAttribute("viewBox", fallback.viewBox);
    marks.forEach((m) => m.removeAttribute("data-on"));
    peak?.removeAttribute("data-reached");
    if (peak) peak.style.opacity = "";
  };

  if (reduced) {
    const settle = () => {
      measure();
      place(1, false);
    };
    settle();
    window.addEventListener("resize", settle);
    return () => {
      window.removeEventListener("resize", settle);
      gsap.set(rider, { clearProps: "x,y" });
      gsap.set(marks, { clearProps: "x,y,opacity,visibility" });
      restore();
    };
  }

  let cancelled = false;
  let tween: gsap.core.Tween | null = null;
  measure();
  place(0);

  void loadScrollTrigger().then(() => {
    if (cancelled) return;
    // A proxy drives the progress; place() renders it. scrub: true — Lenis already
    // smooths the scroll, and a second lag would pull the Dot off the middle of the screen.
    const progress = { t: 0 };
    tween = gsap.to(progress, {
      t: 1,
      ease: "none",
      onUpdate: () => place(progress.t),
      scrollTrigger: {
        trigger: lane,
        start: "top center",
        end: "bottom center",
        scrub: true,
        invalidateOnRefresh: true,
        // After a refresh, render where the scroll actually is (the refresh resets the tween).
        onRefresh: (self) => {
          measure();
          progress.t = self.progress;
          place(self.progress);
        },
      },
    });
    refreshScrollTriggers();
  });

  return () => {
    cancelled = true;
    tween?.scrollTrigger?.kill();
    tween?.kill();
    gsap.set([clip, svg], { clearProps: "transform" });
    gsap.set(rider, { clearProps: "x,y" });
    gsap.set(marks, { clearProps: "x,y,opacity,visibility" });
    restore();
  };
};
