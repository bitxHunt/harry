import { HEX_ROW, TAU, spaced } from "../geometry.ts";
import { TONE, tonesFor, withSpares, type Shape } from "../shape.ts";

/*
  ops: the DevOps infinity loop, tilted toward the viewer: a dotted tube with a brighter
  core line, flowing around like a pipeline that never stops.
*/
const A = 2.05, TILT = -0.95, TUBE = 0.2, LIFT = 0.1;
const VISIBLE = 0.55; // a thin tube needs fewer dots to stay airy; the rest are hidden

// the loop's centre line (a lemniscate with a slight up-down wave), written into `out`
const centre = (u: number, out: Float64Array) => {
  const d = 1 + Math.sin(u) ** 2;
  out[0] = (A * Math.cos(u)) / d;
  out[1] = Math.sin(2 * u) * 0.28;
  out[2] = (A * Math.sin(u) * Math.cos(u)) / d;
};

// u at each fraction of the loop's length, so dots flow at an even spacing
const TABLE = 2048;
const { length, uOf } = (() => {
  const p = new Float64Array(3), q = new Float64Array(3);
  const lens = new Float64Array(TABLE + 1);
  for (let s = 1; s <= TABLE; s++) {
    centre((TAU * (s - 1)) / TABLE, p);
    centre((TAU * s) / TABLE, q);
    lens[s] = lens[s - 1] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  }
  const total = lens[TABLE];
  const table = new Float32Array(TABLE + 1);
  for (let j = 0, s = 1; j <= TABLE; j++) {
    const target = (total * j) / TABLE;
    while (s < TABLE && lens[s] < target) s++;
    table[j] = (TAU * (s - 1 + (target - lens[s - 1]) / (lens[s] - lens[s - 1] || 1))) / TABLE;
  }
  return { length: total, uOf: table };
})();
const uAt = (f: number) => uOf[Math.floor((((f % 1) + 1) % 1) * TABLE)];
const SPEED = 0.42 / length; // loops per second, the same for every dot so spacing never drifts

// a dot: f = where along the loop (0 to 1), spin = angle around the tube, or -1 on the core line
type Dot = { f: number; spin: number };
const dotsAt = (h: number): Dot[] => {
  const around = Math.max(6, Math.round((TAU * TUBE) / h));
  const rings = Math.round(length / (h * HEX_ROW));
  const tube = Array.from({ length: rings * around }, (_, j): Dot => {
    const ring = Math.floor(j / around), a = j % around;
    return { f: (ring + (a % 2) * 0.5) / rings, spin: (TAU * a) / around }; // every other dot half a step on: a woven look
  });
  const coreN = Math.round(length / (h * 0.5)); // the core line is drawn tighter, so it reads as the bright centre
  const core = Array.from({ length: coreN }, (_, j): Dot => ({ f: j / coreN, spin: -1 }));
  return [...core, ...tube];
};

export const pipeline = (n: number): Shape => {
  const shown = spaced(Math.round(n * VISIBLE), dotsAt);
  const dots = withSpares(shown, n);
  const f0 = Float32Array.from(dots, (d) => d.f);
  const spin = Float32Array.from(dots, (d) => d.spin);
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  const p = new Float64Array(3), q = new Float64Array(3); // scratch, so a frame allocates nothing
  const motion = (out: Float32Array, t: number) => {
    for (let i = 0; i < n; i++) {
      const s = spin[i];
      const u = uAt(f0[i] + t * SPEED * (s < 0 ? 1.3 : 1));
      centre(u, p);
      let x = p[0], y = p[1], z = p[2];
      if (s >= 0) {
        // offset around the tube, square to the loop's direction
        centre(u + 0.001, q);
        const tl = Math.hypot(q[0] - x, q[1] - y, q[2] - z) || 1;
        const tx = (q[0] - x) / tl, ty = (q[1] - y) / tl, tz = (q[2] - z) / tl;
        const nl = Math.hypot(tz, tx) || 1;
        const nx = -tz / nl, nz = tx / nl; // tangent × up
        const bx = ty * nz, by = tz * nx - tx * nz, bz = -ty * nx; // tangent × normal
        const c = Math.cos(s) * TUBE, sn = Math.sin(s) * TUBE;
        x += nx * c + bx * sn;
        y += by * sn;
        z += nz * c + bz * sn;
      }
      out[i * 3] = x;
      out[i * 3 + 1] = y * cosT - z * sinT + LIFT;
      out[i * 3 + 2] = y * sinT + z * cosT;
    }
  };
  const positions = new Float32Array(n * 3);
  motion(positions, 0);
  return { positions, motion, tones: tonesFor(n, shown.length, () => TONE.theme) };
};
