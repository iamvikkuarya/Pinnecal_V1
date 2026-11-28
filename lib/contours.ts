/**
 * Map contour lines around a summit: nested, irregular closed loops, like the rings
 * on a topographic map. Pure function of its inputs (same on server and client).
 *
 * All rings share the same wobble, scaled to their radius, so they nest and never
 * cross. Coordinates are centred on (0, 0).
 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => +n.toFixed(1);

export function contourRings({
  seed,
  rings,
  inner,
  outer,
  samples = 72,
}: {
  seed: number;
  /** Number of rings. */
  rings: number;
  /** Radius of the innermost and outermost ring. */
  inner: number;
  outer: number;
  samples?: number;
}) {
  const rand = mulberry32(seed);
  // Shared wobble: a few low-frequency lobes, so the shape reads as terrain, not a target.
  const lobes = [2, 3, 5].map((k, i) => ({ k, phase: rand() * Math.PI * 2, amp: 0.13 / (i + 1) }));
  // A ridge running off one side: rings stretch further out toward it the wider they get.
  const ridgeAngle = rand() * Math.PI * 2;

  return Array.from({ length: rings }, (_, i) => {
    const p = rings === 1 ? 0 : i / (rings - 1);
    const r = inner + (outer - inner) * p;
    let d = "";
    for (let s = 0; s <= samples; s++) {
      const a = (s / samples) * Math.PI * 2;
      const wobble = lobes.reduce((sum, l) => sum + l.amp * Math.sin(l.k * a + l.phase), 0);
      const ridge = 0.18 * p * Math.max(0, Math.cos(a - ridgeAngle)) ** 3;
      const rr = r * (1 + wobble * (0.4 + 0.6 * p) + ridge);
      d += `${s === 0 ? "M" : "L"}${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`;
    }
    return `${d}Z`;
  });
}
