"use client";

import { dot } from "@/components/dot/controller";
import {
  CONTOURS3D,
  SPIRAL_END,
  VIEW,
  campStops,
  facingAt,
  pointAlong,
  project,
  spiralRoute,
  summitMarker,
  type P2,
  type P3,
} from "@/lib/mountain3d";
import type { SceneInit } from "../SceneMotion";

/**
 * /process — the climb (components/process/ProcessRoute.tsx).
 *
 * Everywhere: the packing checklists (ticks kept in this browser), their counts, "Open
 * all camps" and the jump buttons.
 * Desktop: draws the line-work mountain (same geometry as home Stage 3) with one route
 * spiralling up it and a camp per stage. Scrolling the itinerary walks the Dot up the
 * route: it holds at each camp while you read it, then walks on to the next. The
 * mountain turns with it so the Dot stays on the near face. At Launch it plants a flag.
 * Reduced motion: the Dot steps straight to where you are, no lag or bob.
 */
const STORE = "pn-process-pack";
/** The panel is roomier than home's scene: zoom the view in and centre the mountain. */
const ZOOM = 1.28;
const AIM = {
  from: { x: VIEW.width / 2, y: VIEW.height * 0.47 },
  to: { x: VIEW.width / 2, y: VIEW.height * 0.53 },
};
const pad = (n: number) => String(n).padStart(2, "0");

export const init: SceneInit = (root, { reduced, desktop }) => {
  const entries = Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-camp]"));
  if (!entries.length) return () => {};
  const offs: (() => void)[] = [];
  const on = (
    t: EventTarget,
    type: string,
    fn: (e: Event) => void,
    opts?: AddEventListenerOptions | boolean,
  ) => {
    t.addEventListener(type, fn, opts);
    offs.push(() => t.removeEventListener(type, fn, opts));
  };

  /* ---------- packing lists ---------- */
  let ticks: Record<string, 1> = {};
  try {
    ticks = JSON.parse(localStorage.getItem(STORE) ?? "{}") as Record<string, 1>;
  } catch {
    ticks = {};
  }
  const boxes = Array.from(root.querySelectorAll<HTMLInputElement>("[data-pack]"));
  boxes.forEach((b) => (b.checked = !!ticks[b.dataset.pack!]));
  const total = root.querySelector<HTMLElement>("[data-pack-total]");
  const counts = () => {
    let done = 0;
    root.querySelectorAll<HTMLElement>("[data-pack-count]").forEach((el) => {
      const mine = boxes.filter((b) => b.dataset.packCamp === el.dataset.packCount);
      const n = mine.filter((b) => b.checked).length;
      done += n;
      el.textContent = `${n} of ${mine.length} packed`;
    });
    if (total)
      total.innerHTML = `<b class="font-semibold text-ink">${done}</b> of ${boxes.length} packed for the whole climb`;
  };
  on(root, "change", (e) => {
    const b = e.target as HTMLInputElement;
    if (!b.dataset?.pack) return;
    if (b.checked) ticks[b.dataset.pack] = 1;
    else delete ticks[b.dataset.pack];
    try {
      localStorage.setItem(STORE, JSON.stringify(ticks));
    } catch {
      /* private mode: ticks just don't persist */
    }
    counts();
  });
  counts();

  /* ---------- open all / jump ---------- */
  const openAll = root.querySelector<HTMLButtonElement>("[data-open-all]");
  const label = () => {
    if (openAll)
      openAll.textContent = entries.every((e) => e.open) ? "Close all camps" : "Open all camps";
  };
  if (openAll) {
    openAll.hidden = false;
    label();
    on(openAll, "click", () => {
      const open = entries.some((e) => !e.open);
      entries.forEach((e) => (e.open = open));
      label();
    });
  }
  const jumps = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-climb-jump]"));
  jumps.forEach((b) =>
    on(b, "click", () => {
      const d = root.querySelector<HTMLDetailsElement>(`#${CSS.escape(b.dataset.climbJump!)}`);
      if (!d) return;
      d.open = true;
      d.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      d.querySelector("summary")?.focus({ preventScroll: true });
    }),
  );

  /* ---------- the climb (desktop) ---------- */
  const canvas = root.querySelector<HTMLCanvasElement>("[data-climb-canvas]");
  const walker = root.querySelector<HTMLElement>("[data-climb-walker]");
  const ctx = canvas?.getContext("2d");
  if (!desktop || !canvas || !walker || !ctx) {
    on(root, "toggle", label, true);
    return () => offs.forEach((f) => f());
  }
  root.setAttribute("data-climb-ready", "");

  const css = getComputedStyle(root);
  const token = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const C = {
    line: token("--pn-line", "#777775"),
    ink: token("--pn-ink", "#1e1e1e"),
    soft: token("--pn-ink-soft", "#5e5e5c"),
    node: token("--pn-node-fill", "#fbf8f2"),
    font: token("--font-bricolage", "ui-sans-serif") + ", ui-sans-serif, system-ui, sans-serif",
  };
  const names = entries.map((e) => e.querySelector("h2")?.textContent ?? "");
  const durs = jumps.map(
    (_, i) => entries[i]?.querySelector(".process-camp-meta span:last-child")?.textContent ?? "",
  );
  const nowNum = root.querySelector<HTMLElement>("[data-climb-num]");
  const nowName = root.querySelector<HTMLElement>("[data-climb-name]");
  const nowDur = root.querySelector<HTMLElement>("[data-climb-dur]");

  const route = spiralRoute();
  const stops = campStops(entries.length);
  const LAUNCH = names.findIndex((n) => /launch/i.test(n));

  let px = 1;
  let boxW = 1;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const s = (r.width / VIEW.width) * dpr;
    ctx.setTransform(
      s * ZOOM,
      0,
      0,
      s * ZOOM,
      s * (AIM.to.x - AIM.from.x * ZOOM),
      s * (AIM.to.y - AIM.from.y * ZOOM),
    );
    px = VIEW.width / r.width / ZOOM;
    boxW = r.width;
    draw();
  };

  /** A polyline (cut at fraction `upto`), split into near and far runs. */
  const runs = (points: P3[], phi: number, upto = 1) => {
    const near = new Path2D();
    const far = new Path2D();
    const end = Math.max(0, Math.min(1, upto)) * (points.length - 1);
    let prev: P2 | null = null;
    let side: boolean | null = null;
    for (let k = 0; k <= Math.ceil(end); k++) {
      let p3 = points[k]!;
      if (k > end) {
        const a = points[k - 1]!;
        const t = end - (k - 1);
        p3 = { x: a.x + (p3.x - a.x) * t, y: a.y + (p3.y - a.y) * t, z: a.z + (p3.z - a.z) * t };
      }
      const p = project(p3, phi);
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
  const stroke = (
    path: Path2D,
    color: string,
    alpha: number,
    width: number,
    dash: number[] = [],
  ) => {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * px;
    ctx.setLineDash(dash.map((d) => d * px));
    ctx.stroke(path);
  };

  let target = stops[0]!;
  let shown = target;
  let active = -1;
  let t0 = performance.now();

  function draw() {
    const u = shown;
    const phi = facingAt(u);
    ctx!.save();
    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
    ctx!.restore();
    ctx!.lineCap = "round";
    ctx!.lineJoin = "round";

    for (const ring of CONTOURS3D) {
      const { near, far } = runs(ring, phi);
      stroke(far, C.line, 0.18, 1);
      stroke(near, C.line, 0.55, 1);
    }
    // The route ahead (dashed), then the part climbed (solid).
    const all = runs(route, phi);
    stroke(all.far, C.soft, 0.25, 1.5, [6, 6]);
    stroke(all.near, C.soft, 0.7, 1.5, [6, 6]);
    const done = runs(route, phi, u / SPIRAL_END);
    stroke(done.far, C.ink, 0.3, 2.6);
    stroke(done.near, C.ink, 1, 2.6);

    // Camps, and the summit ▲ for the last.
    ctx!.setLineDash([]);
    ctx!.font = `600 ${12 * px}px ${C.font}`;
    ctx!.textBaseline = "middle";
    ctx!.textAlign = "left";
    stops.forEach((s, i) => {
      const p = project(pointAlong(route, s / SPIRAL_END), phi);
      const near = p.depth >= -0.05;
      const passed = i <= Math.max(active, 0);
      ctx!.globalAlpha = near ? 1 : 0.3;
      ctx!.lineWidth = 1.4 * px;
      ctx!.strokeStyle = C.ink;
      ctx!.fillStyle = passed ? C.ink : C.node;
      if (i === stops.length - 1) {
        const m = new Path2D(summitMarker({ x: p.x, y: p.y - 4 * px }, 16 * px));
        ctx!.fill(m);
        ctx!.stroke(m);
      } else {
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, 6 * px, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.stroke();
      }
      if (i !== active) {
        ctx!.fillStyle = i < active ? C.ink : C.soft;
        ctx!.fillText(pad(i + 1), p.x + 12 * px, p.y);
      }
    });

    // The Dot (a DOM actor over the canvas) and the camp name beside it.
    const d = project(pointAlong(route, u / SPIRAL_END), phi);
    const bob = reduced ? 0 : Math.sin((performance.now() - t0) / 520) * 1.6;
    const k = boxW / VIEW.width;
    const bx = (d.x - AIM.from.x) * ZOOM + AIM.to.x;
    const by = (d.y - AIM.from.y) * ZOOM + AIM.to.y;
    walker!.style.translate = `${bx * k}px ${by * k - 15 + bob}px`;
    ctx!.globalAlpha = 1;
    ctx!.fillStyle = C.ink;
    ctx!.font = `600 ${15 * px}px ${C.font}`;
    ctx!.fillText(names[Math.max(active, 0)] ?? "", d.x + 24 * px, d.y - 15 * px);
  }

  const setActive = (i: number) => {
    if (i === active) return;
    const was = active;
    active = i;
    jumps.forEach((b, k) => {
      b.toggleAttribute("data-on", k === i);
      b.toggleAttribute("data-done", k < i);
    });
    if (nowNum) nowNum.textContent = `Camp ${pad(i + 1)} of ${pad(entries.length)}`;
    if (nowName) nowName.textContent = names[i] ?? "";
    if (nowDur) nowDur.textContent = durs[i] ?? "";
    if (dot.activeName === "process") {
      if (LAUNCH >= 0) dot.setAccessory("flag", i >= LAUNCH);
      if (was >= 0 && i === entries.length - 1) void dot.setState("celebrate");
      else if (was >= 0) void dot.setState("curious", { toward: entries[i]!.querySelector("h2")! });
    }
  };

  // Scroll → where the Dot should be: hold at a camp for the first half of its entry,
  // then walk on toward the next.
  const track = () => {
    const line = window.innerHeight * 0.4;
    const tops = entries.map((e) => e.getBoundingClientRect().top);
    let i = 0;
    tops.forEach((t, k) => {
      if (t <= line) i = k;
    });
    const next = i < tops.length - 1 ? tops[i + 1]! : tops[i]! + entries[i]!.offsetHeight;
    const frac =
      tops[0]! > line
        ? 0
        : Math.max(0, Math.min(1, (line - tops[i]!) / Math.max(1, next - tops[i]!)));
    const walk = Math.max(0, (frac - 0.55) / 0.45);
    target = i < stops.length - 1 ? stops[i]! + (stops[i + 1]! - stops[i]!) * walk : stops[i]!;
    setActive(i);
    if (reduced) {
      shown = target;
      draw();
    } else wake();
  };

  // Animate while the Dot catches up, and while the panel is on screen (the bob).
  let raf = 0;
  let visible = true;
  const loop = () => {
    raf = 0;
    const gap = target - shown;
    shown = Math.abs(gap) < 0.0004 ? target : shown + gap * 0.09;
    draw();
    if (visible || shown !== target) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (!raf && !reduced) raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    if (visible) wake();
  });
  io.observe(root);

  let ticking = false;
  on(
    window,
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        track();
      });
    },
    { passive: true },
  );
  on(window, "resize", resize);
  on(
    root,
    "toggle",
    () => {
      label();
      track();
    },
    true,
  );

  resize();
  track();
  void document.fonts?.ready.then(draw);

  return () => {
    offs.forEach((f) => f());
    io.disconnect();
    cancelAnimationFrame(raf);
    root.removeAttribute("data-climb-ready");
    walker.style.translate = "";
    if (dot.activeName === "process") dot.setAccessory("flag", false);
    t0 = 0;
  };
};
