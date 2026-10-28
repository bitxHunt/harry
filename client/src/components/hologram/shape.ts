import { spaced, type Vec } from "./geometry.ts";

/*
  A particle sculpture: `n` points (x, y, z) inside roughly a radius-2 sphere, plus a
  colour role per point. Some shapes also move on their own (`motion`): it rewrites the
  positions for time t, and `positions` is that motion at t = 0.
*/
export type Shape = {
  positions: Float32Array;
  tones: Float32Array; // per-particle colour role, see TONE
  motion?: (out: Float32Array, t: number) => void;
};

// Colour roles a shape can give its particles (read by the shader in hologram-scene).
// fine = small white dots (eyes); hidden = spare particles a sparse shape doesn't draw
export const TONE = { theme: 0, white: 1, warm: 2, dim: 3, fine: 4, hidden: 5 } as const;

/*
  A shape usually draws fewer dots than there are particles, so its dots stay airy. The
  spare particles still need a place for the morph to fly them to: they sit on top of
  drawn dots (spread out by a large prime step) and are hidden by their tone.
*/
export const withSpares = <T,>(shown: T[], n: number): T[] =>
  Array.from({ length: n }, (_, i) => shown[i < shown.length ? i : (i * 7919) % shown.length]);

export const tonesFor = (n: number, shown: number, toneOf: (i: number) => number) => {
  const tones = new Float32Array(n).fill(TONE.hidden);
  for (let i = 0; i < shown; i++) tones[i] = toneOf(i);
  return tones;
};

/*
  Builds a still shape from parts that all share ONE dot spacing h, so a cable, a
  surface and an outline look like the same material. `dense` < 1 draws a part tighter
  on purpose (an accent such as the 8 or the eyes). h is picked so the parts add up to
  n * visible: a thin shape (all lines) draws fewer dots so they don't crowd.
*/
export type Part = { tone?: number; dense?: number; at: (h: number) => Vec[] };

export const assemble = (n: number, parts: Part[], { scale = 1, visible = 1 } = {}): Shape => {
  const dots = spaced(Math.round(n * visible), (h) => parts.flatMap((p) => p.at(h * (p.dense ?? 1)).map((v) => [v, p.tone ?? TONE.theme] as const)));
  const positions = new Float32Array(n * 3);
  withSpares(dots, n).forEach(([v], i) => positions.set([v[0] * scale, v[1] * scale, v[2] * scale], i * 3));
  return { positions, tones: tonesFor(n, dots.length, (i) => dots[i][1]) };
};
