/*
  Even samplers for dot sculptures. Points are placed, never scattered: spheres use a
  Fibonacci spiral, flat patches a hex grid, lines and rings equal steps along their
  length, and surfaces of revolution rows as far apart as the dots in each row. Even
  spacing is what makes a dot sculpture read as precise rather than noisy, so nothing
  here uses Math.random().
*/

export type Vec = [number, number, number];
export type Vec2 = [number, number];
export type Box = [x0: number, x1: number, y0: number, y1: number];
export type Curve = (t: number) => Vec; // t runs 0 to 1

export const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
export const HEX_ROW = Math.sqrt(3) / 2; // row height of a hex grid, per unit of dot spacing

export const rotX = ([x, y, z]: Vec, a: number): Vec => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
export const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const line = (a: Vec, b: Vec): Curve => (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Ramanujan's approximation of an ellipse's perimeter
export const ellipsePerimeter = (a: number, b: number) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

// the classic heart curve: x from -16 to 16, y from -17 (point) to about 12 (lobes)
export const heartCurve = (t: number): Vec2 => {
  const a = TAU * t;
  return [16 * Math.sin(a) ** 3, 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)];
};

export const quadBezier = (p: Vec2, c: Vec2, q: Vec2, t: number): Vec2 => [
  (1 - t) ** 2 * p[0] + 2 * (1 - t) * t * c[0] + t * t * q[0],
  (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * c[1] + t * t * q[1],
];

// ---------- points on surfaces and curves ----------

// k points over a sphere on a Fibonacci spiral: every dot has about the same gap to its neighbours
export const sphere = (k: number, r: number): Vec[] =>
  Array.from({ length: k }, (_, j) => {
    const y = 1 - (2 * (j + 0.5)) / k;
    const ring = Math.sqrt(1 - y * y);
    const a = j * GOLDEN_ANGLE;
    return [Math.cos(a) * ring * r, y * r, Math.sin(a) * ring * r];
  });

// area each dot covers on a hex grid at spacing h
export const cell = (h: number) => h * h * HEX_ROW;

// dots for a sphere at spacing h
export const sphereAt = (h: number, r: number) => sphere(Math.max(1, Math.round((4 * Math.PI * r * r) / cell(h))), r);

export const STEPS = 600; // samples used to measure curves and profiles

/*
  A curve measured once: its length, and `take(k)` for k points at equal distances along
  it (by length, not by t, so steep parts aren't sparse). Measure a curve once and reuse
  it, because shapes take points from the same curves many times while fitting a spacing.
*/
export type Measured = { length: number; take: (k: number) => Vec[] };

export const measure = (f: Curve, closed = false): Measured => {
  const pts = Array.from({ length: STEPS + 1 }, (_, s) => f(s / STEPS));
  const lens = new Float64Array(STEPS + 1);
  for (let s = 1; s <= STEPS; s++) lens[s] = lens[s - 1] + dist(pts[s], pts[s - 1]);
  const length = lens[STEPS];
  const take = (k: number) => {
    const out: Vec[] = [];
    for (let j = 0, s = 1; j < k; j++) {
      const target = length * (closed ? j / k : (j + 0.5) / k);
      while (s < STEPS && lens[s] < target) s++;
      const a = (target - lens[s - 1]) / (lens[s] - lens[s - 1] || 1);
      const p = pts[s - 1], q = pts[s];
      out.push([p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a, p[2] + (q[2] - p[2]) * a]);
    }
    return out;
  };
  return { length, take };
};

// dots along measured curves at spacing h
export const lineAt = (h: number, curves: Measured[]): Vec[] => curves.flatMap((c) => c.take(Math.max(1, Math.round(c.length / h))));

// a hex grid (the most even flat packing) at spacing h inside a 2D region, placed in 3D
export const regionAt = (h: number, [x0, x1, y0, y1]: Box, inside: (x: number, y: number) => boolean, place: (x: number, y: number) => Vec): Vec[] => {
  const out: Vec[] = [];
  const rowH = h * HEX_ROW;
  for (let row = 0, y = y0 + rowH / 2; y <= y1; row++, y += rowH)
    for (let x = x0 + (row % 2 ? h : h / 2); x <= x1; x += h) if (inside(x, y)) out.push(place(x, y));
  return out;
};

/*
  A surface of revolution measured along its side profile. `radius(c)` is the profile at
  coordinate c (from `from` to `to`); rows are laid at equal distances along the profile,
  so a rounded end gets as many rows as a straight stretch.
*/
export const profile = (from: number, to: number, radius: (c: number) => number) => {
  const cs = Array.from({ length: STEPS + 1 }, (_, s) => from + ((to - from) * s) / STEPS);
  const lens = new Float64Array(STEPS + 1);
  for (let s = 1; s <= STEPS; s++) lens[s] = lens[s - 1] + Math.hypot(cs[s] - cs[s - 1], radius(cs[s]) - radius(cs[s - 1]));
  // the coordinate at a given distance along the profile (binary search)
  const at = (len: number) => {
    let lo = 0, hi = STEPS;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (lens[mid] < len) lo = mid + 1;
      else hi = mid;
    }
    return cs[lo];
  };
  // row coordinates at spacing h: the first half a step in, then one hex row apart
  const rows = (h: number) => {
    const out: number[] = [];
    for (let len = h / 2; len < lens[STEPS]; len += h * HEX_ROW) out.push(at(len));
    return out;
  };
  return { rows };
};

// ---------- 2D region tests ----------

export const everywhere = () => true;

export const oval = (cx: number, cy: number, rx: number, ry: number) => (x: number, y: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
export const ovalBox = (cx: number, cy: number, rx: number, ry: number): Box => [cx - rx, cx + rx, cy - ry, cy + ry];

// even-odd test: is (x, y) inside the closed outline?
export const insidePolygon = (poly: Vec2[], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// both mirrored halves (eyes, feet, flippers)
export const pair = <T,>(side: (s: -1 | 1) => T[]) => [...side(-1), ...side(1)];

// ---------- fitting a dot count ----------

// k items at even steps through a longer list
export const pickEven = <T,>(items: T[], k: number): T[] => Array.from({ length: k }, (_, j) => items[Math.floor((j * items.length) / k)]);

// Finds the spacing h at which gen(h) gives just over k items, then keeps k of them evenly.
// The tolerance is tight so hardly any dots are dropped (a dropped dot shows as a gap).
export const spaced = <T,>(k: number, gen: (h: number) => T[]): T[] => {
  if (k <= 0) return [];
  let h = 0.05, pts = gen(h);
  for (let it = 0; it < 60 && (pts.length < k || pts.length > k * 1.005); it++) {
    h *= Math.sqrt(Math.max(pts.length, 1) / k) * (pts.length < k ? 0.998 : 1.001);
    pts = gen(h);
  }
  while (pts.length < k) pts = gen((h *= 0.995));
  return pickEven(pts, k);
};
