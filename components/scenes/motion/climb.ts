"use client";

import { dot } from "@/components/dot/controller";
import { VIEW, facing, project, routes3d, sunAt } from "@/lib/mountain3d";
import { gsap, loadScrollTrigger, refreshScrollTriggers } from "@/lib/motion/gsap";
import { getLenis } from "@/lib/motion/scroll";
import type { SceneInit } from "../SceneMotion";
import { createMountain, type MountainState } from "./mountain";

/**
 * Stage 3 — The Climb: "Every route to the top." A line-work 3D mountain with one trail
 * per service, all reaching the summit where the Dot waits (TheClimb.tsx,
 * lib/mountain3d.ts, motion/mountain.ts).
 *
 * Each time the route in play changes, the mountain turns until that route faces you
 * (a short eased turn, the shorter way round), and the route draws up the slope with a
 * climber pin at its tip. The Dot is the sun, low in the sky beside the mountain: it
 * sinks to the right as the routes are climbed and looks down each new route.
 *
 * Desktop + motion: the section pins; scrolling moves through the routes, the route
 * card on the right follows. Keyboard: focusing a service scrolls to its route; the
 * progress stops glide there. Mobile / reduced motion: the service crossing the middle
 * of the screen becomes the route in play (reduced motion: the view jumps, every trail
 * is drawn). Hovering a service highlights its trail without turning the mountain.
 *
 * The canvas repaints only while something changes; everything else is transform and
 * opacity. The server's still mountain stays underneath until the live one is ready.
 */
export const init: SceneInit = (root, { reduced, desktop }) => {
  const pin = root.querySelector<HTMLElement>("[data-climb-pin]");
  const track = root.querySelector<HTMLElement>("[data-climb-track]");
  const frame = root.querySelector<HTMLElement>("[data-mountain-frame]");
  const canvas = root.querySelector<HTMLCanvasElement>("[data-mountain]");
  const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-node]"));
  const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-climb-step]"));
  if (!pin || !track || !frame || !canvas || nodes.length === 0) return () => {};

  const routes = routes3d(nodes.length);
  const mountain = createMountain(canvas, routes);
  if (!mountain) return () => {};
  frame.setAttribute("data-live", "");

  const state: MountainState = {
    phi: facing(routes[0]!.bearing),
    drawn: routes.map(() => 0),
    active: -1,
    hover: -1,
  };
  const paint = () => mountain.update({ ...state, drawn: [...state.drawn] });

  /* ---------------------------------------------------------------- drawing */
  const round = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
  /** Climb route i to fraction f (0–1). */
  const draw = (i: number, f: number) => {
    const v = round(f);
    if (state.drawn[i] === v) return;
    state.drawn[i] = v;
    paint();
  };

  /* ---------------------------------------------------------------- turning */
  let turn: gsap.core.Tween | null = null;
  /** Turn the mountain so route i faces the viewer, the shorter way round. */
  const face = (i: number) => {
    const target = facing(routes[i]!.bearing);
    // The equivalent of the target angle nearest to where we are now.
    const delta = Math.atan2(Math.sin(target - state.phi), Math.cos(target - state.phi));
    turn?.kill();
    if (reduced) {
      state.phi += delta;
      paint();
      return;
    }
    turn = gsap.to(state, {
      phi: state.phi + delta,
      duration: 0.9,
      ease: "power2.inOut",
      onUpdate: paint,
    });
  };

  /* ---------------------------------------------------------------- the sun */
  // The Dot is the sun here: it sinks across the sky as the routes are climbed. Moved
  // with transforms from its start spot; the frame's size is cached (no layout reads).
  const sun = root.querySelector<HTMLElement>("[data-climb-sun]");
  const sky = { t: 0, w: frame.clientWidth, h: frame.clientHeight };
  const start = sunAt(0);
  const placeSun = () => {
    if (!sun) return;
    const p = sunAt(sky.t);
    gsap.set(sun, {
      x: ((p.x - start.x) / 100) * sky.w,
      y: ((p.y - start.y) / 100) * sky.h,
    });
  };
  const frameSize = new ResizeObserver(() => {
    sky.w = frame.clientWidth;
    sky.h = frame.clientHeight;
    placeSun();
  });
  frameSize.observe(frame);
  let sunTween: gsap.core.Tween | null = null;
  /** Move the sun to t (0–1): straight there when scrubbed, eased otherwise. */
  const setSun = (t: number, eased: boolean) => {
    sunTween?.kill();
    if (!eased || reduced) {
      sky.t = t;
      placeSun();
      return;
    }
    sunTween = gsap.to(sky, { t, duration: 0.9, ease: "power2.inOut", onUpdate: placeSun });
  };

  /** Where route i's trailhead will be on screen once it faces the viewer. */
  const trailheadOnScreen = (i: number) => {
    const p = project(routes[i]!.points[0]!, facing(routes[i]!.bearing));
    const r = canvas.getBoundingClientRect();
    return { x: r.left + (p.x / VIEW.width) * r.width, y: r.top + (p.y / VIEW.height) * r.height };
  };

  /* ---------------------------------------------------------------- active service */
  let active = -1;
  const setActive = (i: number) => {
    if (i === active) return;
    if (active >= 0) nodes[active]?.removeAttribute("data-active");
    nodes[i]?.setAttribute("data-active", "");
    active = i;
    state.active = i;
    face(i);
    paint();
    // The progress row under the route card: climbed · current · still to climb.
    steps.forEach((s, j) => {
      if (j < i) s.setAttribute("data-state", "done");
      else if (j === i) s.setAttribute("data-state", "active");
      else s.removeAttribute("data-state");
      if (j === i) s.setAttribute("aria-current", "step");
      else s.removeAttribute("aria-current");
    });
    // The Dot on the summit looks down the route coming into view.
    if (dot.activeName === "climb") void dot.setState("curious", { toward: trailheadOnScreen(i) });
  };

  /* ---------------------------------------------------------------- hover → highlight */
  // A service in the list, or its stop in the progress row, highlights its trail.
  const indexOf = (el: EventTarget | null) => {
    const i = nodes.indexOf(el as HTMLElement);
    return i >= 0 ? i : steps.indexOf(el as HTMLElement);
  };
  const hoverOn = (e: Event) => {
    state.hover = indexOf(e.currentTarget);
    paint();
  };
  const hoverOff = () => {
    state.hover = -1;
    paint();
  };
  const hoverable = [...nodes, ...steps];
  hoverable.forEach((el) => {
    el.addEventListener("pointerenter", hoverOn);
    el.addEventListener("pointerleave", hoverOff);
    el.addEventListener("focus", hoverOn);
    el.addEventListener("blur", hoverOff);
  });

  const teardown = desktop && !reduced ? pinned() : stacked();

  return () => {
    teardown();
    turn?.kill();
    sunTween?.kill();
    frameSize.disconnect();
    if (sun) gsap.set(sun, { clearProps: "x,y" });
    mountain.destroy();
    frame.removeAttribute("data-live");
    hoverable.forEach((el) => {
      el.removeEventListener("pointerenter", hoverOn);
      el.removeEventListener("pointerleave", hoverOff);
      el.removeEventListener("focus", hoverOn);
      el.removeEventListener("blur", hoverOff);
    });
    nodes.forEach((n) => n.removeAttribute("data-active"));
    steps.forEach((s) => {
      s.removeAttribute("data-state");
      s.removeAttribute("aria-current");
    });
  };

  /* ================================================================ desktop: pinned */
  function pinned() {
    const n = routes.length;
    let cancelled = false;
    let tween: gsap.core.Tween | null = null;
    let celebrated = false;

    /** Progress 0–1 across the whole pin → which route is in play, and how far it's climbed. */
    const render = (p: number) => {
      const seg = Math.min(n - 0.0001, Math.max(0, p) * n);
      const i = Math.floor(seg);
      // The first part of each share of the scroll is the turn; then the route draws,
      // and it rests at the top for the last part.
      const f = Math.min(1, Math.max(0, (seg - i - 0.15) / 0.7));
      for (let j = 0; j < n; j++) draw(j, j < i ? 1 : j > i ? 0 : f);
      setActive(i);
      setSun(Math.max(0, Math.min(1, p)), false);
      if (p >= 0.995 && !celebrated && dot.activeName === "climb") {
        celebrated = true;
        void dot.setState("excited");
      } else if (p < 0.9) celebrated = false;
    };

    render(0);
    void loadScrollTrigger().then(() => {
      if (cancelled) return;
      const progress = { p: 0 };
      tween = gsap.to(progress, {
        p: 1,
        ease: "none",
        onUpdate: () => render(progress.p),
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          // About 0.4 of a screen of scrolling per route: long enough to watch each turn
          // and draw, short enough that the pin never feels like it has taken over.
          end: () => `+=${Math.round(window.innerHeight * 0.4 * n)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          // A refresh (another scene loading, a resize) re-renders the tween from its
          // start; put the scene back where the scroll actually is.
          onRefresh: (self) => {
            progress.p = self.progress;
            render(self.progress);
          },
        },
      });
      refreshScrollTriggers();
    });

    /** The scroll position where route i is fully drawn. */
    const yFor = (i: number) => {
      const st = tween?.scrollTrigger;
      return st ? st.start + (st.end - st.start) * ((i + 0.9) / n) : null;
    };

    // Keyboard users: focusing a service scrolls to its route.
    const onFocusIn = (e: FocusEvent) => {
      const node = (e.target as Element | null)?.closest<HTMLElement>("[data-node]");
      const y = node ? yFor(nodes.indexOf(node)) : null;
      if (y === null) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    };
    track!.addEventListener("focusin", onFocusIn);

    // A stop in the progress row glides to its route, turning the mountain on the way.
    const onStep = (e: Event) => {
      const y = yFor(steps.indexOf(e.currentTarget as HTMLElement));
      if (y === null) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    };
    steps.forEach((s) => s.addEventListener("click", onStep));

    return () => {
      cancelled = true;
      track!.removeEventListener("focusin", onFocusIn);
      steps.forEach((s) => s.removeEventListener("click", onStep));
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }

  /* ================================================================ mobile / reduced */
  function stacked() {
    const anim = { f: 0 };
    let tween: gsap.core.Tween | null = null;

    const activate = (i: number) => {
      if (i === active) return;
      setActive(i);
      setSun(i / Math.max(1, routes.length - 1), true);
      // Reduced motion: every trail stays drawn; the service in view is highlighted.
      if (reduced) return;
      routes.forEach((_, j) => {
        if (j < i) draw(j, 1);
        else if (j > i) draw(j, 0);
      });
      tween?.kill();
      anim.f = state.drawn[i] ?? 0;
      // Draw once the mountain has mostly turned.
      tween = gsap.to(anim, {
        f: 1,
        delay: anim.f > 0 ? 0 : 0.45,
        duration: 1.1 * (1 - anim.f) + 0.1,
        ease: "power1.inOut",
        onUpdate: () => draw(i, anim.f),
      });
    };

    // The service crossing the middle of the screen becomes active. An observer on a
    // thin band replaces measuring every node on every scroll frame.
    const band = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).pop();
        if (hit) activate(nodes.indexOf(hit.target as HTMLElement));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    // Start from the service nearest the middle.
    routes.forEach((_, j) => draw(j, reduced ? 1 : 0));
    const mid = window.innerHeight / 2;
    let nearest = 0;
    let nearestDist = Infinity;
    nodes.forEach((node, i) => {
      const r = node.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    activate(nearest);
    nodes.forEach((node) => band.observe(node));

    return () => {
      band.disconnect();
      tween?.kill();
    };
  }
};
