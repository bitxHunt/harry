import { TAU, cell, ellipsePerimeter, oval, ovalBox, pair, profile, regionAt, sphere, type Vec } from "../geometry.ts";
import { TONE, assemble, type Shape } from "../shape.ts";

/*
  dev: Tux, modelled on Larry Ewing's original Linux penguin, sitting: a squat
  bottom-heavy body on a flat base, white face + belly, big white eyes with dark pupils,
  a wide warm beak, and flat feet sticking out in front.
*/
const BOTTOM = -1.0, TOP = 1.15;
// half-width at height y: small head, widest low down (sitting pear)
const halfWidth = (y: number) => 0.46 + 0.5 * Math.exp(-((y + 0.5) ** 2) / 0.5);
// the top of the head closes into a dome; the bottom stays a slightly narrowed flat seat
const DOME = 0.62;
const width = (y: number) => {
  const dome = y > DOME ? Math.sqrt(Math.max(0, 1 - ((y - DOME) / (TOP - DOME)) ** 2)) : 1;
  const seat = y < BOTTOM + 0.12 ? 0.92 : 1;
  return halfWidth(y) * dome * seat;
};
const DEPTH = 0.82; // the body is an ellipse in cross-section, shallower front to back

const bodyAt = (y: number, a: number): Vec => {
  const w = width(y);
  return [Math.sin(a) * w, y, Math.cos(a) * w * DEPTH];
};
// a point on the front of the body, lifted off it slightly so markings sit on top
const front = (x: number, y: number, lift = 0.02): Vec => {
  const w = width(y);
  const a = Math.asin(Math.max(-1, Math.min(1, x / (w * 0.98))));
  return [x, y, Math.cos(a) * w * DEPTH + lift];
};

const body = profile(BOTTOM, TOP, width);
const skin = (h: number) =>
  body.rows(h).flatMap((y, row) => {
    const w = width(y);
    const c = Math.round(ellipsePerimeter(w, w * DEPTH) / h);
    return Array.from({ length: c }, (_, j) => bodyAt(y, (TAU * (j + row * 0.5)) / c));
  });

const EYE_Y = 0.78, EYE_X = 0.16;
const eyeArea = (x: number, y: number) => ((Math.abs(x) - EYE_X) / 0.13) ** 2 + ((y - EYE_Y) / 0.18) ** 2 < 1;
const patch = (x: number, y: number) => (oval(0, -0.35, 0.7, 0.66)(x, y) || oval(0, 0.66, 0.38, 0.3)(x, y)) && !eyeArea(x, y);
const beakArea = oval(0, 0.55, 0.28, 0.1);
const beak = (h: number, cy: number, ry: number) =>
  regionAt(h, ovalBox(0, cy, 0.26, ry), oval(0, cy, 0.26, ry), (x, y) => {
    const [px, py, pz] = front(x, y, 0.06);
    return [px, py, pz + 0.1 * (1 - Math.abs(x) / 0.26)];
  });
// flipper: a flattened ellipsoid; its dot count comes from its surface area (Thomsen's formula)
const FA = 0.12, FB = 0.45, FC = 0.25;
const FLIPPER_AREA = 4 * Math.PI * (((FA * FB) ** 1.6 + (FA * FC) ** 1.6 + (FB * FC) ** 1.6) / 3) ** (1 / 1.6);

export const penguin = (n: number): Shape =>
  assemble(
    n,
    [
      // black body and head, with holes where the face, belly and beak sit so those read cleanly
      { tone: TONE.dim, at: (h) => skin(h).filter(([x, y, z]) => z < 0 || !(patch(x, y) || eyeArea(x, y) || beakArea(x, y))) },
      { tone: TONE.white, at: (h) => regionAt(h, [-0.8, 0.8, -0.95, 1.0], patch, front) }, // belly + face
      {
        // eye whites: ovals of fine dots, with a pupil-sized hole looking inward
        tone: TONE.fine,
        dense: 0.35,
        at: (h) =>
          pair((s) =>
            regionAt(
              h,
              ovalBox(s * EYE_X, EYE_Y, 0.11, 0.16),
              (x, y) => oval(s * EYE_X, EYE_Y, 0.11, 0.16)(x, y) && !oval(s * (EYE_X - 0.035), EYE_Y - 0.02, 0.055, 0.085)(x, y),
              (x, y) => front(x, y, 0.06),
            ),
          ),
      },
      { tone: TONE.warm, dense: 0.8, at: (h) => [...beak(h, 0.58, 0.06), ...beak(h, 0.5, 0.045)] }, // beak, upper and lower
      {
        // feet: flat ovals sticking out in front of the seat, toes splayed
        tone: TONE.warm,
        at: (h) =>
          pair((s) => {
            const spread = s * 0.35;
            return regionAt(h, ovalBox(0, 0, 0.32, 0.24), oval(0, 0, 0.32, 0.24), (fx, fz) => [
              s * 0.38 + fx * Math.cos(spread) - fz * Math.sin(spread),
              BOTTOM,
              0.62 + fx * Math.sin(spread) + fz * Math.cos(spread),
            ]);
          }),
      },
      {
        // flippers: resting at the sides, angled slightly out and forward
        tone: TONE.dim,
        at: (h) =>
          pair((s) =>
            sphere(Math.max(1, Math.round(FLIPPER_AREA / cell(h))), 1).map(([x, y, z]): Vec => {
              const fx = x * FA, fy = y * FB, fz = z * FC, tilt = s * 0.5;
              return [s * 0.9 + fx * Math.cos(tilt) - fy * Math.sin(tilt), -0.35 + fx * Math.sin(tilt) + fy * Math.cos(tilt), fz + 0.1];
            }),
          ),
      },
    ],
    { scale: 1.2 },
  );
