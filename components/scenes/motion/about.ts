"use client";

import { dot } from "@/components/dot/controller";
import {
  CONTOURS3D,
  SPIRAL_END,
  SUMMIT3D,
  facingAt,
  pointAlong,
  projectWith,
  spiralRoute,
  type Camera,
  type P3,
} from "@/lib/mountain3d";
import { onScroll, scrollY } from "@/lib/motion/scroll";
import type { SceneInit } from "../SceneMotion";

/**
 * /about — the climb (components/about/AboutClimb.tsx).
 *
 * Every device: tells the header whether it sits over the night (event "pn:header-night"),
 * so it turns dark at the top of the page and back to white at sunrise / past the scene.
 *
 * Desktop: turns the section into one pinned scene (data-climb-on) and draws it on a
 * canvas each frame while it's on screen: the sky (night → dawn), stars, the line-work
 * mountain (home Stage 3's geometry), the route, the team's headlamps roped behind the
 * Dot, and the sunrise. Scroll progress (0 → 1 through the section) drives everything;
 * the drawn state eases toward it. Captions and guide cards show for their own
 * [data-at, data-to) window. The real Dot (a DOM actor) leads the rope, looks at each
 * guide as they're introduced, and at the summit lifts off and grows into the sun.
 * Reduced motion: no lag, no flicker, no bob; the scene still follows the scroll.
 */
const TURN = 1.15 * Math.PI;
const GAP = 0.03; // spacing between headlamps along the route
const TILT = 0.42;

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB =>
  a.map((v, i) => Math.round(v + (b[i]! - v) * t)) as RGB;
const rgba = (c: RGB, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// [progress, sky top, sky low, line colour]
const KEYS: [number, RGB, RGB, RGB][] = (
  [
    [0, "#0d0d0c", "#1d1b19", "#f2f0e9"],
    [0.62, "#0f1016", "#201f27", "#f2f0e9"],
    [0.86, "#1d2033", "#4a3940", "#f2f0e9"],
    [0.905, "#8d7f93", "#f0b38f", "#f2f0e9"],
    [0.925, "#f4ece6", "#f6dcc6", "#777775"],
    [1, "#ffffff", "#ffffff", "#777775"],
  ] as const
).map(([p, a, b, c]) => [p, hex(a), hex(b), hex(c)]);
/** Past this the sky is day: the captions turn ink and the header goes back to white. */
const DAWN = 0.915;

function palette(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1]![0]) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const t = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0])));
  const e = t * t * (3 - 2 * t);
  return { top: mix(a[1], b[1], e), low: mix(a[2], b[2], e), line: mix(a[3], b[3], e) };
}

/** Where the Dot (rope leader) is on the route at progress p: eased from foot to summit. */
function leadU(p: number) {
  const t = Math.max(0, Math.min(1, (p - 0.04) / (0.9 - 0.04)));
  const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return 0.02 + (SPIRAL_END - 0.02) * e * 0.999;
}

export const init: SceneInit = (root, { reduced, desktop }) => {
  const header = () => document.querySelector("header");
  let night = true;
  const tellHeader = (on: boolean) => {
    if (on === night) return;
    night = on;
    window.dispatchEvent(new CustomEvent("pn:header-night", { detail: on }));
  };

  // Section extent in page coordinates, measured on resize (scroll handlers get y only).
  let top = 0;
  let span = 1;
  let bottom = 0;
  const measure = () => {
    const r = root.getBoundingClientRect();
    top = r.top + scrollY();
    bottom = top + r.height;
    span = Math.max(1, r.height - window.innerHeight);
  };

  /* ---------- below desktop: just the header ---------- */
  if (!desktop) {
    measure();
    const hh = header()?.offsetHeight ?? 64;
    const off = onScroll((y) => tellHeader(y + hh < bottom));
    window.addEventListener("resize", measure);
    tellHeader(scrollY() + hh < bottom);
    return () => {
      off();
      window.removeEventListener("resize", measure);
      tellHeader(false);
    };
  }

  /* ---------- desktop: the scene ---------- */
  const canvas = root.querySelector<HTMLCanvasElement>("[data-about-canvas]");
  const context = canvas?.getContext("2d");
  const dotEl = root.querySelector<HTMLElement>("[data-about-dot]");
  if (!canvas || !context || !dotEl) return () => {};
  const ctx: CanvasRenderingContext2D = context;
  root.setAttribute("data-climb-on", "");
  const caps = Array.from(root.querySelectorAll<HTMLElement>(".about-cap"));
  const guides = Array.from(root.querySelectorAll<HTMLElement>("[data-guide]"));
  const cue = root.querySelector<HTMLElement>("[data-about-cue]");
  const N = guides.length;
  const teamFrom = guides.length ? +guides[0]!.dataset.at! : 1;
  const teamTo = guides.length ? +guides[N - 1]!.dataset.to! : 1;

  const route = spiralRoute(500, TURN, 9, 0.22);
  const at = (u: number): P3 => pointAlong(route, u / SPIRAL_END);
  const stars = Array.from({ length: 220 }, () => [
    Math.random(),
    Math.pow(Math.random(), 1.6) * 0.75,
    Math.random() * 1.1 + 0.25,
    Math.random() * 6.28,
  ]);

  let W = 0;
  let H = 0;
  const cam: Camera = { cx: 0, cy: 0, scale: 300, tilt: TILT };
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measure();
  };

  const runs = (points: P3[], phi: number, upto = 1) => {
    const near = new Path2D();
    const far = new Path2D();
    const end = Math.max(0, Math.min(1, upto)) * (points.length - 1);
    let side: boolean | null = null;
    let prev: { x: number; y: number } | null = null;
    for (let k = 0; k <= Math.ceil(end); k++) {
      let p3 = points[k]!;
      if (k > end) {
        const a = points[k - 1]!;
        const t = end - (k - 1);
        p3 = { x: a.x + (p3.x - a.x) * t, y: a.y + (p3.y - a.y) * t, z: a.z + (p3.z - a.z) * t };
      }
      const p = projectWith(p3, phi, cam);
      const isNear = p.depth >= -0.05;
      const path = isNear ? near : far;
      if (side !== isNear) {
        path.moveTo((prev ?? p).x, (prev ?? p).y);
        side = isNear;
      }
      path.lineTo(p.x, p.y);
      prev = p;
    }
    return { near, far };
  };
  const stroke = (path: Path2D, c: RGB, a: number, w: number, dash: number[] = []) => {
    ctx.setLineDash(dash);
    ctx.lineWidth = w;
    ctx.strokeStyle = rgba(c, a);
    ctx.stroke(path);
  };
  const lamp = (x: number, y: number, r: number, glow: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    g.addColorStop(0, `rgba(255,236,200,${glow})`);
    g.addColorStop(1, "rgba(255,236,200,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,248,230,0.95)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  let target = 0;
  let shown = 0;
  let guideNow = -2;
  let summited = false;

  const read = (y: number) => {
    target = Math.max(0, Math.min(1, (y - top) / span));
    const hh = header()?.offsetHeight ?? 72;
    tellHeader(y + hh < bottom && target < DAWN);
    wake();
  };

  function draw(time: number) {
    const p = shown;
    const C = palette(p);
    const day = p >= DAWN;
    root.toggleAttribute("data-day", day);

    const zoom = 1 + 0.35 * Math.pow(p, 1.3);
    cam.scale = Math.min(W / 1000, H / 760) * 511 * zoom;
    cam.cx = W * 0.56;
    cam.cy = H * (0.62 + 0.1 * p);
    const u = leadU(p);
    const phi = facingAt(Math.max(0, u - 0.06), TURN);

    // Sky and stars.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, rgba(C.top));
    sky.addColorStop(1, rgba(C.low));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    const dark = 1 - Math.max(0, Math.min(1, (p - 0.86) / 0.06));
    if (dark > 0) {
      ctx.fillStyle = "#f2f0e9";
      for (const [x, y, r, ph] of stars) {
        ctx.globalAlpha = dark * (reduced ? 0.7 : 0.4 + 0.35 * Math.sin(time / 1100 + ph!));
        ctx.beginPath();
        ctx.arc(x! * W, y! * H, r!, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // The mountain, the route ahead (dashed) and the stretch climbed (solid).
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const ring of CONTOURS3D) {
      const { near, far } = runs(ring, phi);
      stroke(far, C.line, 0.07, 1);
      stroke(near, C.line, 0.3, 1);
    }
    const all = runs(route, phi);
    stroke(all.far, C.line, 0.1, 1.3, [5, 7]);
    stroke(all.near, C.line, 0.35, 1.3, [5, 7]);
    const done = runs(route, phi, u / SPIRAL_END);
    stroke(done.far, C.line, 0.3, 2);
    stroke(done.near, C.line, 0.85, 2);
    ctx.setLineDash([]);

    const sP = projectWith(SUMMIT3D, phi, cam);
    ctx.strokeStyle = rgba(C.line, 0.9);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sP.x, sP.y - 16);
    ctx.lineTo(sP.x + 9, sP.y - 2);
    ctx.lineTo(sP.x - 9, sP.y - 2);
    ctx.closePath();
    ctx.stroke();

    // The rope team: a lamp per guide behind the Dot.
    const lead = projectWith(at(u), phi, cam);
    const lamps = Array.from({ length: N }, (_, k) =>
      projectWith(at(Math.max(0.005, u - GAP * (k + 1))), phi, cam),
    );
    ctx.strokeStyle = rgba(C.line, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    [lead, ...lamps].forEach((q, i) => (i ? ctx.lineTo(q.x, q.y - 6) : ctx.moveTo(q.x, q.y - 6)));
    ctx.stroke();
    const lampsOn = 1 - Math.max(0, Math.min(1, (p - 0.86) / 0.08));
    const now =
      p >= teamFrom && p < teamTo
        ? guides.findIndex((g) => p >= +g.dataset.at! && p < +g.dataset.to!)
        : -1;
    lamps.forEach((q, k) => {
      const flick = reduced ? 1 : 0.85 + 0.15 * Math.sin(time / 180 + k * 2.1);
      const on = k === now;
      lamp(q.x, q.y - 6, on ? 3.6 : 2.4, (on ? 0.55 : 0.32) * flick * lampsOn + 0.04);
      if (on) {
        ctx.strokeStyle = "rgba(242,240,233,0.8)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(q.x, q.y - 6, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // Guide cards: one at a time, on the right, joined to their lamp.
    if (now !== guideNow) {
      guideNow = now;
      guides.forEach((g, k) => g.toggleAttribute("data-on", k === now));
      if (now >= 0 && dot.activeName === "about")
        void dot.setState("curious", { toward: guides[now]! });
    }
    if (now >= 0) {
      const card = guides[now]!.getBoundingClientRect();
      const box = canvas!.getBoundingClientRect();
      const q = lamps[now]!;
      ctx.strokeStyle = "rgba(242,240,233,0.45)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(q.x, q.y - 6);
      ctx.lineTo(card.left - box.left, card.top - box.top + 36);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // The Dot: leads the rope, then lifts off the summit and becomes the sun.
    const rise = Math.max(0, Math.min(1, (p - 0.9) / 0.1));
    const lift = rise * rise * (3 - 2 * rise);
    const bob = reduced ? 0 : Math.sin(time / 500) * 1.5;
    const sunX = sP.x + Math.min(260, W * 0.17);
    const sunY = sP.y + 70;
    const dx = lead.x + (sunX - lead.x) * lift;
    const dy = lead.y - 18 + bob + (sunY - (lead.y - 18)) * lift;
    const scale = 1 + 3.2 * lift;
    const r = 13 * scale;
    const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, r * (4 + 3 * lift));
    g.addColorStop(0, `rgba(255,217,198,${0.75 + 0.2 * lift})`);
    g.addColorStop(1, "rgba(255,217,198,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, dy, r * (4 + 3 * lift), 0, Math.PI * 2);
    ctx.fill();
    dotEl!.style.translate = `${dx}px ${dy}px`;
    dotEl!.style.scale = String(scale);
    if (lift > 0.6 && !summited) {
      summited = true;
      if (dot.activeName === "about") void dot.setState("celebrate");
    } else if (lift < 0.2) summited = false;

    // Captions.
    for (const c of caps) c.toggleAttribute("data-on", p >= +c.dataset.at! && p < +c.dataset.to!);
    if (cue) cue.style.opacity = p < 0.03 ? "1" : "0";
  }

  // Draw while on screen and while catching up with the scroll.
  let raf = 0;
  let visible = false;
  const loop = (time: number) => {
    raf = 0;
    const gap = target - shown;
    shown = reduced || Math.abs(gap) < 0.0003 ? target : shown + gap * 0.1;
    draw(time);
    if (visible) raf = requestAnimationFrame(loop);
  };
  function wake() {
    if (!raf && visible) raf = requestAnimationFrame(loop);
  }
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    wake();
  });
  io.observe(root);

  resize();
  const off = onScroll(read);
  window.addEventListener("resize", resize);
  read(scrollY());
  shown = target;

  return () => {
    off();
    io.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    root.removeAttribute("data-climb-on");
    root.removeAttribute("data-day");
    caps.forEach((c) => c.removeAttribute("data-on"));
    guides.forEach((g) => g.removeAttribute("data-on"));
    dotEl.style.translate = "";
    dotEl.style.scale = "";
    tellHeader(false);
  };
};
