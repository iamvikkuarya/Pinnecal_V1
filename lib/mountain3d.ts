/**
 * "Every route to the top" (home Stage 3): a 3D mountain made of its own contour lines.
 *
 * The contours of Stage 2's trail map, lifted to their heights and stacked, make a
 * line-work mountain. Seven trails (one per service) start at trailheads around its
 * foot and switchback up to the summit. The view turns about the summit's vertical
 * axis so the route in play faces the viewer; the summit sits on that axis, so it (and
 * the Dot on it) never moves while the mountain turns.
 *
 * Pure: geometry and projection only, same on server and client. The server draws a
 * still view as SVG (no-JS / first paint); motion/mountain.ts draws the live view on a
 * canvas. No 3D library and no WebGL: a few hundred points projected by hand.
 *
 * World units: the mountain's foot has radius ~1, the summit is at height PEAK, y is up.
 * Screen units: a VIEW.width × VIEW.height box (the SVG viewBox / canvas, scaled).
 */
export type P3 = { x: number; y: number; z: number };
export type P2 = { x: number; y: number; depth: number };

const PEAK = 0.66;
/** Height profile by normalised radius q (0 = summit, ~1 = foot): steep top, long skirts. */
const heightAt = (q: number) => PEAK * Math.exp(-Math.pow(Math.max(0, q) / 0.46, 1.55));
/** Radius where the height profile reaches h (inverse of heightAt). */
const radiusAt = (h: number) => 0.46 * Math.pow(-Math.log(h / PEAK), 1 / 1.55);

/**
 * The mountain's plan shape: a few lobes and a ridge running off to one side, growing
 * toward the foot (p = 0 at the summit, 1 at the foot), so it reads as terrain.
 */
function shape(theta: number, p: number) {
  const lobes =
    0.15 * Math.sin(2 * theta + 0.7) +
    0.08 * Math.sin(3 * theta + 2.1) +
    0.05 * Math.sin(5 * theta + 4.0) +
    0.025 * Math.sin(9 * theta + 1.3);
  const ridge = 0.3 * Math.pow(Math.max(0, Math.cos(theta - 0.9)), 3);
  const shoulder = 0.18 * Math.pow(Math.max(0, Math.cos(theta + 2.3)), 4);
  // Irregular from just below the summit (p^0.6), not only at the foot.
  return 1 + Math.pow(p, 0.6) * (lobes + ridge + shoulder);
}

const RINGS = 13;
const RING_SAMPLES = 128;

/** The contour lines in 3D: equal steps of height, each ring at its own elevation. */
export const CONTOURS3D: P3[][] = Array.from({ length: RINGS }, (_, k) => {
  const h = PEAK * (1 - (k + 1) / (RINGS + 1));
  const r = radiusAt(h);
  return Array.from({ length: RING_SAMPLES + 1 }, (_, s) => {
    const t = (s / RING_SAMPLES) * Math.PI * 2;
    const rr = r * shape(t, Math.min(1, r));
    return { x: Math.cos(t) * rr, y: h, z: Math.sin(t) * rr };
  });
});

export const SUMMIT3D: P3 = { x: 0, y: PEAK, z: 0 };

const tri = (x: number) => (2 / Math.PI) * Math.asin(Math.sin(x));

export type Route3D = {
  /** Trailhead (its bearing round the mountain, radians) and the path up, foot first. */
  bearing: number;
  points: P3[];
  /** Where the route's number sits, just outside its trailhead. */
  label: P3;
};

/** Seven trails from trailheads spaced round the foot, switchbacking up to the summit. */
export function routes3d(count: number): Route3D[] {
  return Array.from({ length: count }, (_, i) => {
    // Start in front and go round, so the turn between routes is always the same way.
    const bearing = Math.PI / 2 + (i * Math.PI * 2) / count;
    const bends = 5 + (i % 2);
    const swing = 0.24 * (i % 2 ? -1 : 1);
    const steps = 150;
    const points = Array.from({ length: steps + 1 }, (_, s) => {
      const u = (s / steps) * 0.985; // stop just under the summit, where the Dot sits
      const q = 0.97 * (1 - u);
      // Switchbacks across the face (wide low down, tight near the top), with a slight
      // spiral so each trail curls round the mountain as it climbs.
      const theta = bearing + swing * Math.pow(1 - u, 0.8) * tri(Math.PI * bends * u) + 0.35 * u;
      const rr = q * shape(theta, Math.min(1, q));
      return { x: Math.cos(theta) * rr, y: heightAt(q) + 0.006, z: Math.sin(theta) * rr };
    });
    const lr = 1.16 * shape(bearing, 1);
    return {
      bearing,
      points,
      label: { x: Math.cos(bearing) * lr, y: 0, z: Math.sin(bearing) * lr },
    };
  });
}

/** The view angle that turns a bearing to face the viewer. */
export const facing = (bearing: number) => bearing - Math.PI / 2;

/* ------------------------------------------------------------------ projection */

/** The screen box everything is projected into (also the SVG viewBox). */
export const VIEW = { width: 1000, height: 740 } as const;
/** Camera: looking down at the mountain (tilt, radians) from a distance (perspective). */
const TILT = 0.5;
const DISTANCE = 4.2;
const SCALE = 300;
const CENTRE = { x: VIEW.width / 2, y: VIEW.height * 0.48 };

/**
 * Project a point for a view angle phi (the mountain turned about its vertical axis).
 * depth > 0: toward the viewer (front face); < 0: the far side.
 */
export function project(p: P3, phi: number): P2 {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  // Turn about y. A point at bearing b ends up at bearing b - phi.
  const x = p.x * c + p.z * s;
  const z = -p.x * s + p.z * c;
  // Tilt: the camera looks down, so far points (z < 0) rise on screen.
  const up = p.y * Math.cos(TILT) - z * Math.sin(TILT);
  const depth = z * Math.cos(TILT) + p.y * Math.sin(TILT);
  const k = DISTANCE / (DISTANCE - depth);
  return { x: CENTRE.x + x * k * SCALE, y: CENTRE.y - up * k * SCALE, depth };
}

/** Where the summit lands on screen. It's on the turning axis, so this never changes. */
export const SUMMIT_SCREEN = project(SUMMIT3D, 0);

/** The ▲ summit marker (screen units), sitting on the summit point. */
export function summitMarker(p: { x: number; y: number }, size = 15) {
  const h = size * 0.88;
  return `M${f(p.x)} ${f(p.y - h)}L${f(p.x + size / 2)} ${f(p.y)}L${f(p.x - size / 2)} ${f(p.y)}Z`;
}

/**
 * The Dot is the sun in this scene: low in the sky to the upper right of the mountain,
 * sinking further right and lower as the routes are climbed (t: 0 → 1), like the day
 * getting later. In % of the scene box; it never crosses the mountain's outline.
 */
export function sunAt(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return { x: 76 + 12 * u, y: 12 + 14 * Math.pow(u, 1.4) };
}

/* ------------------------------------------------------------------ still view (SVG) */

const f = (n: number) => +n.toFixed(1);

/** A projected polyline split into front and back runs (the back drawn fainter). */
export function sides(points: P3[], phi: number) {
  const front: string[] = [];
  const back: string[] = [];
  let run: P2[] = [];
  let runFront: boolean | null = null;
  const flush = () => {
    if (run.length > 1) {
      const d = run.map((p, k) => `${k ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join("");
      (runFront ? front : back).push(d);
    }
  };
  for (const p3 of points) {
    const p = project(p3, phi);
    const isFront = p.depth >= -0.05;
    if (runFront !== null && isFront !== runFront) {
      const last = run[run.length - 1]!;
      flush();
      run = [last]; // keep the line continuous across the change
    }
    runFront = isFront;
    run.push(p);
  }
  flush();
  return { front: front.join(""), back: back.join("") };
}

/* ------------------------------------------------------------------ /process: one route */

/**
 * /process — "How we climb": a single route that spirals up the same mountain, with a
 * camp on it per stage (the first near the trailhead, the last on the summit). The view
 * follows the climber: `facingAt(u)` turns the mountain so the point reached at `u` is
 * on the face toward you. u runs 0 (trailhead) → SPIRAL_END (just under the summit).
 */
export const SPIRAL_END = 0.985;
const SPIRAL_START = Math.PI / 2;
const SPIRAL_TURN = 1.55 * Math.PI;
const spiralCentre = (u: number, turn = SPIRAL_TURN) => SPIRAL_START + turn * u;

/** /process uses the defaults; /about a gentler turn with more, tighter switchbacks. */
export function spiralRoute(steps = 420, turn = SPIRAL_TURN, bends = 7, swing = 0.2): P3[] {
  return Array.from({ length: steps + 1 }, (_, s) => {
    const u = (s / steps) * SPIRAL_END;
    const q = 0.97 * (1 - u);
    // Short switchbacks (wide low down, tight near the top) on a slow spiral.
    const theta = spiralCentre(u, turn) + swing * Math.pow(1 - u, 0.8) * tri(Math.PI * bends * u);
    const rr = q * shape(theta, Math.min(1, q));
    return { x: Math.cos(theta) * rr, y: heightAt(q) + 0.006, z: Math.sin(theta) * rr };
  });
}

/** The view angle that keeps the climber (at u) on the near face. */
export const facingAt = (u: number, turn = SPIRAL_TURN) => spiralCentre(u, turn) - Math.PI / 2;

/** A camera of its own (centre, scale, tilt), for scenes that frame the mountain differently. */
export type Camera = { cx: number; cy: number; scale: number; tilt: number };
export function projectWith(p: P3, phi: number, cam: Camera): P2 {
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const x = p.x * c + p.z * s;
  const z = -p.x * s + p.z * c;
  const up = p.y * Math.cos(cam.tilt) - z * Math.sin(cam.tilt);
  const depth = z * Math.cos(cam.tilt) + p.y * Math.sin(cam.tilt);
  const k = DISTANCE / (DISTANCE - depth);
  return { x: cam.cx + x * k * cam.scale, y: cam.cy - up * k * cam.scale, depth };
}

/** Where each of `count` camps sits on the spiral; the last one is the summit. */
export function campStops(count: number): number[] {
  const first = 0.02;
  return Array.from({ length: count }, (_, i) =>
    i === count - 1 ? SPIRAL_END : first + (0.84 - first) * Math.pow(i / (count - 2), 0.92),
  );
}

/** A point part-way along a polyline (t: 0 → 1). */
export function pointAlong(points: P3[], t: number): P3 {
  const n = points.length - 1;
  const f = Math.max(0, Math.min(1, t)) * n;
  const k = Math.min(n - 1, Math.floor(f));
  const a = points[k]!;
  const b = points[k + 1]!;
  const m = f - k;
  return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m, z: a.z + (b.z - a.z) * m };
}
