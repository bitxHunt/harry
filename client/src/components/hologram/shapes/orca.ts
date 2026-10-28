import { TAU, ellipsePerimeter, heartCurve, insidePolygon, oval, profile, quadBezier, regionAt, spaced, type Box, type Vec, type Vec2 } from "../geometry.ts";
import { TONE, tonesFor, withSpares, type Shape } from "../shape.ts";

/*
  harry: an orca, swimming. The body is rings of dots around a whale profile (black),
  with the white belly, chin, flank sweep and eye patch picked out, a sickle-shaped
  dorsal fin, pectoral fins and heart-shaped tail flukes. A slow wave runs down the body
  to the tail. x runs from the tail (-) to the nose (+).
*/
const TAIL = -1.85, NOSE = 1.55, R = 0.52;
const SPAN = NOSE - TAIL;

/*
  Body radius along its length (u: 0 at the tail, 1 at the nose).
  - behind the peak: a cosine ease, (1 - cos(pi v)) / 2, whose slope is zero at the tail,
    so a thin tail stock widens gradually into the body
  - ahead of the peak: a superellipse cap, which keeps the head full and round (an
    orca's melon, no snout) and closes it as a dome at the nose
  - the last few percent: a quarter-circle cap that rounds the tail stock off to a point
    inside the root of the flukes, so the body never ends in a flat cut
*/
const PEAK = 0.56, STOCK = 0.16, END = 0.07; // thickest point; tail stock radius (share of R); cap length
const radius = (x: number) => {
  const u = (x - TAIL) / SPAN;
  if (u >= PEAK) return R * Math.max(0, 1 - ((u - PEAK) / (1 - PEAK)) ** 3.2) ** 0.38;
  const cap = u < END ? Math.sqrt(1 - (1 - u / END) ** 2) : 1;
  return R * (STOCK + (1 - STOCK) * (1 - Math.cos((Math.PI * u) / PEAK)) / 2) * cap;
};
// side to side the body is narrower than it is tall, and the tail stock is squeezed flat
// (tall and thin, like a keel) rather than round: that is what stops it looking like a missile
const wide = (x: number) => 0.5 + 0.38 * Math.sin((Math.PI / 2) * Math.min(1, (x - TAIL) / SPAN / 0.55));
// the spine arches: a humped back that settles toward the head and the tail
const arch = (x: number) => 0.09 * Math.sin(Math.PI * ((x - TAIL) / SPAN) ** 0.8);
const BELLY = 0.82; // the belly is flatter than the back

// white markings, in body terms: u along the body (0 tail, 1 nose), v = height / radius
const isWhite = (u: number, v: number, side: number) =>
  (v < -0.72 && u > 0.3 && u < 0.92) || // belly stripe
  (v < -0.35 && u > 0.88) || // chin
  (side > 0.45 && ((u - 0.34) / 0.1) ** 2 + ((v + 0.25) / 0.38) ** 2 < 1) || // white flank sweep behind the belly
  (side > 0.55 && ((u - 0.77) / 0.065) ** 2 + ((v - 0.32) / 0.16) ** 2 < 1); // eye patch

// dorsal fin outline, curved like a sickle: the front edge bulges forward and up, the back
// edge curves in, and the tip sweeps backward
const FIN_H = 0.72;
const FIN_FRONT: Vec2 = [0.3, 0], FIN_TIP: Vec2 = [-0.38, FIN_H], FIN_BACK: Vec2 = [-0.3, 0];
const DORSAL = [
  ...Array.from({ length: 40 }, (_, j) => quadBezier(FIN_FRONT, [0.22, FIN_H * 0.85], FIN_TIP, j / 40)), // front edge, bulging
  ...Array.from({ length: 40 }, (_, j) => quadBezier(FIN_TIP, [-0.06, FIN_H * 0.3], FIN_BACK, j / 40)), // back edge, curving in
];
// fluke outline: the heart curve turned sideways, point forward (a = 0 at the tail stock)
const FLUKE_W = 0.62, FLUKE_LEN = 0.62;
const FLUKE = Array.from({ length: 160 }, (_, j): Vec2 => {
  const [x, y] = heartCurve(j / 160);
  return [((y + 17) / 29) * FLUKE_LEN, (x / 16) * FLUKE_W];
});

type Dot = [Vec, number];
const body = profile(TAIL, NOSE, radius);

const skin = (h: number): Dot[] => {
  const out: Dot[] = [];
  body.rows(h).forEach((x, row) => {
    const r = radius(x), w = r * wide(x), yc = arch(x), u = (x - TAIL) / SPAN;
    const c = Math.max(3, Math.round(ellipsePerimeter(r, w) / h));
    for (let j = 0; j < c; j++) {
      const a = (TAU * (j + row * 0.5)) / c;
      const v = Math.cos(a), side = Math.abs(Math.sin(a));
      out.push([[x, yc + v * r * (v < 0 ? BELLY : 1), Math.sin(a) * w], isWhite(u, v, side) ? TONE.white : TONE.dim]);
    }
  });
  return out;
};

const fin = (h: number, inside: (x: number, y: number) => boolean, box: Box, place: (x: number, y: number) => Vec): Dot[] =>
  regionAt(h, box, inside, place).map((p) => [p, TONE.dim]);

const parts = (h: number): Dot[] => [
  ...skin(h),
  // dorsal fin, standing on the back
  ...fin(h, (x, y) => insidePolygon(DORSAL, x, y), [-0.4, 0.32, 0, FIN_H], (x, y) => [x, arch(x) + radius(x) * 0.97 + y, 0]),
  // pectoral fins: broad paddles reaching down and out behind the head
  ...[-1, 1].flatMap((s) =>
    fin(h, oval(0, 0, 0.3, 0.18), [-0.3, 0.3, -0.18, 0.18], (a, b) => {
      const back = a + 0.3, out = b + 0.18; // 0 at the root
      return [0.95 - back * 0.85, arch(0.95) - R * 0.55 - out * 0.9, s * (R * wide(0.95) * 0.8 + out * 0.75)];
    }),
  ),
  // tail flukes: the point wraps the end of the tail stock and the two lobes spread out
  // behind it with a deep notch between them. They curve up gently toward the tips like
  // real flukes, so side-on they show as a soft curved blade, not one bright line.
  ...fin(h, (a, b) => insidePolygon(FLUKE, a, b), [0, FLUKE_LEN, -FLUKE_W, FLUKE_W], (a, b) => [
    TAIL + 0.16 - a,
    arch(TAIL) + 0.14 * (b / FLUKE_W) ** 2 + 0.05 * (a / FLUKE_LEN),
    b,
  ]),
];

// The orca is held level (this undoes the scene's own slight downward tilt, so back and
// belly show equally), and scaled and shifted so it fits the frame, flukes included.
const TIP = -0.16, SCALE = 0.92, SHIFT = 0.42;
const VISIBLE = 0.65; // share of particles drawn, so the skin stays airy

export const orca = (n: number): Shape => {
  const shown = spaced(Math.round(n * VISIBLE), parts);
  const base = new Float32Array(n * 3);
  withSpares(shown, n).forEach(([p], i) => base.set(p, i * 3));
  const cos = Math.cos(TIP), sin = Math.sin(TIP);
  // swimming: a wave travels from head to tail, growing toward the tail
  const motion = (out: Float32Array, t: number) => {
    for (let i = 0; i < n * 3; i += 3) {
      const x = base[i], z = base[i + 2];
      const k = ((NOSE - x) / SPAN) ** 2;
      const y = base[i + 1] + Math.sin(t * 1.6 - x * 1.4) * 0.16 * k;
      out[i] = (x + SHIFT) * SCALE;
      out[i + 1] = (y * cos - z * sin) * SCALE;
      out[i + 2] = (y * sin + z * cos) * SCALE;
    }
  };
  const positions = new Float32Array(n * 3);
  motion(positions, 0);
  return { positions, motion, tones: tonesFor(n, shown.length, (i) => shown[i][1]) };
};
