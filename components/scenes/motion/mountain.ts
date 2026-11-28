"use client";

import {
  CONTOURS3D,
  SUMMIT3D,
  VIEW,
  project,
  summitMarker,
  type P2,
  type P3,
  type Route3D,
} from "@/lib/mountain3d";

/**
 * Draws Stage 3's line-work mountain on a canvas (geometry: lib/mountain3d.ts).
 *
 * The far side of every line is drawn fainter than the near side, so the stack of
 * contours reads as a solid mountain without any hidden-line work. A frame is drawn
 * only when something changes (the view turns, a route draws, a hover), batched to one
 * per animation frame. A few hundred projected points per frame: no 3D library, no WebGL.
 */
export type MountainState = {
  /** View angle (radians): the mountain turned about its vertical axis. */
  phi: number;
  /** How far each route has been climbed (0–1). */
  drawn: number[];
  /** The route in play, and the one hovered in the list (-1 for none). */
  active: number;
  hover: number;
};

export function createMountain(canvas: HTMLCanvasElement, routes: Route3D[]) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx: CanvasRenderingContext2D = context;

  // Brand tokens, read once (the canvas can't use CSS variables directly).
  const css = getComputedStyle(canvas);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const C = {
    line: token("--pn-line", "#777775"),
    ink: token("--pn-ink", "#1e1e1e"),
    inkSoft: token("--pn-ink-soft", "#5e5e5c"),
    node: token("--pn-node-fill", "#fbf8f2"),
    mono: token("--font-bricolage", "ui-sans-serif") + ", ui-sans-serif, system-ui, sans-serif",
  };

  let px = 1; // one CSS pixel, in view units
  let state: MountainState | null = null;
  let frame = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const s = (r.width / VIEW.width) * dpr;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    px = VIEW.width / r.width;
    draw();
  };

  /** A polyline (cut at fraction `upto`), projected and split into near and far runs. */
  const paths = (points: P3[], phi: number, upto = 1) => {
    const near = new Path2D();
    const far = new Path2D();
    const n = points.length - 1;
    const end = Math.max(0, Math.min(1, upto)) * n;
    // Runs stay continuous (one moveTo per run), so a dash pattern flows along the line
    // instead of restarting on every short segment.
    let prev: P2 | null = null;
    let runNear: boolean | null = null;
    for (let k = 0; k <= Math.ceil(end); k++) {
      let p3 = points[k]!;
      if (k > end) {
        // The last point is part-way along its segment.
        const a = points[k - 1]!;
        const t = end - (k - 1);
        p3 = { x: a.x + (p3.x - a.x) * t, y: a.y + (p3.y - a.y) * t, z: a.z + (p3.z - a.z) * t };
      }
      const p = project(p3, phi);
      const isNear = p.depth >= -0.05;
      if (prev) {
        if (isNear !== runNear) {
          // A new run (near ↔ far) starts where the last one ended.
          (isNear ? near : far).moveTo(prev.x, prev.y);
          runNear = isNear;
        }
        (isNear ? near : far).lineTo(p.x, p.y);
      } else {
        runNear = null;
      }
      prev = p;
    }
    return { near, far, tip: prev };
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

  const dotAt = (p: P2, r: number, fill: string, ring: string, alpha: number, ringWidth = 1.25) => {
    ctx.globalAlpha = alpha;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * px, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = ringWidth * px;
    ctx.strokeStyle = ring;
    ctx.stroke();
  };

  function draw() {
    frame = 0;
    if (!state) return;
    const { phi, drawn, active, hover } = state;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // The mountain: its contour lines, far side faint.
    for (const ring of CONTOURS3D) {
      const { near, far } = paths(ring, phi);
      stroke(far, C.line, 0.22, 1);
      stroke(near, C.line, 0.62, 1);
    }

    // Every route as planned: faint dots.
    routes.forEach((r, i) => {
      if (i === active || i === hover) return;
      const { near, far } = paths(r.points, phi);
      stroke(far, C.line, 0.25, 1.5, [0.1, 6]);
      stroke(near, C.line, 0.7, 1.5, [0.1, 6]);
    });

    // Routes climbed so far: a footpath. The active one (or a hovered one) in ink.
    let tip: P2 | null = null;
    for (let i = 0; i < routes.length; i++) {
      const r = routes[i]!;
      const highlighted = i === active || i === hover;
      const amount = i === hover && i !== active ? 1 : (drawn[i] ?? 0);
      if (highlighted) {
        // Its plan first, so the stretch still to climb shows the way.
        const plan = paths(r.points, phi);
        stroke(plan.far, C.ink, 0.2, 1.5, [0.1, 6]);
        stroke(plan.near, C.ink, 0.55, 1.5, [0.1, 6]);
      }
      if (amount <= 0) continue;
      const { near, far, tip: end } = paths(r.points, phi, amount);
      const color = highlighted ? C.ink : C.inkSoft;
      const width = highlighted ? 2 : 1.5;
      stroke(far, color, 0.3, width, [6, 6]);
      stroke(near, color, 1, width, [6, 6]);
      if (i === active && amount < 0.999) tip = end;
    }

    // Trailheads and their numbers.
    ctx.font = `${12 * px}px ${C.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const base = project({ x: 0, y: 0, z: 0 }, phi);
    routes.forEach((r, i) => {
      const head = project(r.points[0]!, phi);
      // The number sits a fixed distance outward from its trailhead on screen (away from
      // the mountain's base centre), so it never lands on its own circle, near or far side.
      const dx = head.x - base.x;
      const dy = head.y - base.y;
      const len = Math.hypot(dx, dy) || 1;
      const label = { x: head.x + (dx / len) * 24 * px, y: head.y + (dy / len) * 20 * px };
      const on = i === active || i === hover;
      const alpha = head.depth >= -0.05 ? 1 : 0.6; // far side fainter, still legible
      dotAt(head, 5, on ? C.ink : C.node, on ? C.ink : C.inkSoft, alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = on ? C.ink : C.inkSoft;
      ctx.fillText(String(i + 1).padStart(2, "0"), label.x, label.y);
    });

    // The summit marker: every trail ends here.
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    const summit = new Path2D(summitMarker(project(SUMMIT3D, phi), 15 * px));
    ctx.fillStyle = C.node;
    ctx.fill(summit);
    ctx.lineWidth = 1.5 * px;
    ctx.strokeStyle = C.ink;
    ctx.stroke(summit);

    // The climber, at the tip of the route being drawn.
    if (tip) dotAt(tip, 6, C.ink, C.node, 1, 3.5);
    ctx.globalAlpha = 1;
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  return {
    /** Set the scene; it is drawn on the next animation frame. */
    update(next: MountainState) {
      state = next;
      if (!frame) frame = requestAnimationFrame(draw);
    },
    destroy() {
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    },
  };
}

export type Mountain = NonNullable<ReturnType<typeof createMountain>>;
