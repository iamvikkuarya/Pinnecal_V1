/**
 * Stage 7's route from our summit to the next peak (components/scenes/SummitClimb.tsx,
 * components/scenes/motion/summit.ts). Pure; shared by the server render and the
 * lazy motion module.
 */
export const SUMMIT_VIEW = { width: 600, height: 480 } as const;
export const SUMMIT = { x: 150, y: 228 };
export const NEXT_TOP = { x: 486, y: 150 };

/** Down our ridge, across the col, up the next peak's face. */
const PATH = [
  SUMMIT,
  { x: 246, y: 292 },
  { x: 352, y: 362 },
  { x: 432, y: 250 },
  { x: 466, y: 198 },
  NEXT_TOP,
];
export const ROUTE_D = PATH.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("");
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p.x - PATH[i]!.x, p.y - PATH[i]!.y));
const TOTAL = SEG.reduce((a, b) => a + b, 0);

/** The route walked up to distance d: its corners so far, then the point at d. */
function walkTo(d: number) {
  const pts = [PATH[0]!];
  let left = d;
  for (let i = 0; i < SEG.length; i++) {
    const a = PATH[i]!;
    const b = PATH[i + 1]!;
    if (left <= SEG[i]!) {
      const t = SEG[i]! ? left / SEG[i]! : 0;
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      return pts;
    }
    left -= SEG[i]!;
    pts.push(b);
  }
  return pts;
}

/**
 * The stops: start, one per form step (name, email, what, consent), and the summit on
 * Send — spaced evenly ALONG the route, so every step moves the Dot the same distance.
 */
export const STEPS = 5;
export const STOPS = Array.from({ length: STEPS + 1 }, (_, k) =>
  walkTo((TOTAL * k) / STEPS).at(-1)!,
);

/** The walked line up to stop k, following the route's own corners. */
export const walkedD = (k: number) =>
  walkTo((TOTAL * k) / STEPS)
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join("");

/** Where the Dot's layer sits for stop k (translate, % of the scene). */
export const stopTranslate = (k: number) => {
  const p = STOPS[k]!;
  return `${(p.x / SUMMIT_VIEW.width) * 100}% ${(p.y / SUMMIT_VIEW.height) * 100}%`;
};
