/**
 * "Peaks we've conquered" (home Stage 4): a full-width mountain range drawn as stacked
 * ridgelines — the land sliced into rows from the far horizon toward the viewer, each
 * row drawn as the profile of the ground along it, as seen from a high viewpoint.
 * Nearer rows hide what's behind them (a "floating horizon": rows are walked front to
 * back, and a point shows only if it rises above every row in front).
 *
 * - The featured projects are the range's high peaks: alpine, not domes — a sharp
 *   summit, one steep face and one gentler, and spurs running down the flanks.
 * - Behind them, a far range whose shape carries from row to row, so the back rows
 *   read as a distant skyline rather than noise.
 * - The foreground is trimmed, and every row has its own weight: far rows light and
 *   thin, the peaks' rows strongest, the nearest rows fading out toward the bottom.
 *
 * Pure and deterministic: drawn once, on the server, as SVG (PeaksConquered.tsx).
 * Screen units: a RIDGE_VIEW.width × RIDGE_VIEW.height box (the SVG viewBox).
 */
export const RIDGE_VIEW = { width: 1600, height: 520 } as const;

const ROWS = 26;
const SAMPLES = 260;
/** Depth layers, back to front, for the scroll parallax. */
const LAYERS = 3;
/** How far toward the viewer the rows reach (1 = the old full foreground). */
const NEAREST = 0.8;

const f = (n: number) => Math.round(n);
const o2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Ridged noise: sharp crests, soft valleys. It changes slowly with depth (small q), so
 * neighbouring rows share their shapes and the back rows stack into one skyline.
 */
function ridged(x: number, d: number) {
  const octaves = [
    { f: 6.0, a: 0.5, p: 1.3, q: 0.7 },
    { f: 11.5, a: 0.3, p: 4.2, q: -1.1 },
    { f: 23.0, a: 0.16, p: 2.7, q: 1.6 },
    { f: 47.0, a: 0.08, p: 0.6, q: -2.3 },
  ];
  return octaves.reduce((sum, o) => {
    const s = 1 - Math.abs(Math.sin(o.f * x + o.p + o.q * d));
    return sum + o.a * s * s;
  }, 0);
}

export function ridgelineRange(count: number) {
  const n = Math.max(1, count);
  const HEIGHTS = [0.96, 1.1, 1.0, 1.06, 0.98, 1.04];
  const peaks = Array.from({ length: n }, (_, i) => ({
    x: n === 1 ? 0.5 : 0.18 + (0.64 * i) / (n - 1),
    d: 0.42 + (i % 2 ? -0.05 : 0.04),
    h: HEIGHTS[i % HEIGHTS.length]!,
    // Broad massifs. One steep face, one gentler (alternating sides), so no two mirror.
    left: i % 2 ? 0.125 : 0.095,
    right: i % 2 ? 0.095 : 0.13,
    // A lower shoulder peak on the gentler side.
    shoulder: i % 2 ? -1 : 1,
    seed: i * 2.3 + 0.7,
  }));

  /** One massif's height at (x across 0–1, d depth 0 back → 1 front). */
  const peakAt = (i: number, x: number, d: number) => {
    const p = peaks[i]!;
    const lump = (cx: number, h: number, l: number, rgt: number) => {
      const ax = (x - cx) / (x < cx ? l : rgt);
      const ad = (d - p.d) / 0.2;
      const r = Math.hypot(ax, ad);
      // Between a cone and a dome: a firm summit on broad shoulders.
      return { r, ax, ad, v: h * Math.exp(-Math.pow(r, 1.55) * 1.2) };
    };
    const main = lump(p.x, p.h, p.left, p.right);
    const side = lump(p.x + p.shoulder * 0.075, p.h * 0.62, 0.07, 0.07);
    // Spurs: three ridges running down from the summit, growing toward the foot.
    const spurs =
      1 + 0.14 * Math.cos(3 * Math.atan2(main.ad, main.ax) + p.seed) * Math.min(1, main.r * 0.7);
    // Rock texture on the faces, none at the very top.
    const rock = 0.08 * ridged(x * 3.2 + p.seed, d) * Math.min(1, main.r);
    return Math.max(main.v * (spurs + rock), side.v);
  };

  /** The ground: the project peaks over a far range that is high at the back. */
  const ground = (x: number, d: number) => {
    let h = 0;
    for (let i = 0; i < n; i++) h = Math.max(h, peakAt(i, x, d));
    const far = Math.max(0, 0.36 - 0.36 * d) * ridged(x, d) * (0.7 + 0.3 * Math.sin(x * 4.1 + 0.9));
    const roll = 0.06 * ridged(x * 0.7 + 3.1, d * 2); // low rolling ground in front
    return Math.max(h, far) + roll;
  };

  const { width: W, height: H } = RIDGE_VIEW;
  const t = (r: number) => r / (ROWS - 1); // 0 back → 1 nearest row
  const rowY = (r: number) => 105 + 395 * Math.pow(t(r), 1.15);
  const rowAmp = (r: number) => 260 * (0.45 + 0.55 * t(r));
  /** Line weight per row: far rows light, the peaks' rows strongest, the nearest fading. */
  const rowOpacity = (r: number) => {
    const u = t(r);
    const rise = Math.min(1, u / 0.45);
    const fall = u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.38);
    return o2(0.16 + 0.74 * rise * fall);
  };
  const rowWidth = (r: number) => o2(0.7 + 0.6 * t(r));

  // Floating horizon, front row first: the highest point drawn so far in each column.
  const horizon = Array.from({ length: SAMPLES + 1 }, () => Infinity);
  // Each project peak's summit: the highest visible point of its own massif.
  const summits = peaks.map((p) => ({ x: p.x * W, y: Infinity }));
  const layers = Array.from({ length: LAYERS }, () => [] as { d: string; o: number; w: number }[]);

  for (let r = ROWS - 1; r >= 0; r--) {
    const d = t(r) * NEAREST;
    const layer = Math.min(LAYERS - 1, Math.floor(t(r) * LAYERS));
    const ys = Array.from(
      { length: SAMPLES + 1 },
      (_, k) => rowY(r) - rowAmp(r) * ground(k / SAMPLES, d),
    );
    const runs: string[] = [];
    let run: string[] = [];
    for (let k = 0; k <= SAMPLES; k++) {
      const y = ys[k]!;
      if (y < horizon[k]! - 0.5) {
        const x = k / SAMPLES;
        run.push(`${f(x * W)} ${f(y)}`);
        peaks.forEach((p, i) => {
          const own = Math.abs(x - p.x) < 0.05 && peakAt(i, x, d) > p.h * 0.5;
          if (own && y < summits[i]!.y) summits[i] = { x: x * W, y };
        });
      } else {
        if (run.length > 1) runs.push(`M${run.join("L")}`);
        run = [];
      }
    }
    if (run.length > 1) runs.push(`M${run.join("L")}`);
    if (runs.length) layers[layer]!.push({ d: runs.join(""), o: rowOpacity(r), w: rowWidth(r) });
    for (let k = 0; k <= SAMPLES; k++) horizon[k] = Math.min(horizon[k]!, ys[k]!);
  }

  // The top of the drawing in each column (the sun rests above it).
  const topAt = (x: number) => horizon[Math.max(0, Math.min(SAMPLES, Math.round(x * SAMPLES)))]!;

  return {
    /** Each depth layer's rows, far to near, with their own weight. */
    layers: layers.map((rows) => rows.reverse()),
    summits: summits.map((s) => ({ x: f(s.x), y: f(s.y) })),
    /** Each peak's width on screen (for its highlight and hover area). */
    spans: peaks.map((p) => f((p.left + p.right) * W * 1.4)),
    /** The drawing's top edge at x (0–1), in view units. */
    topAt,
    view: { width: W, height: H },
  };
}
