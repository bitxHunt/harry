import { TAU, lineAt, measure, oval, ovalBox, regionAt, sphereAt, type Curve, type Vec } from "../geometry.ts";
import { TONE, assemble, type Shape } from "../shape.ts";

// pool: an 8-ball. Faint sphere, white circle, and a dense "8" facing the viewer.
const R = 1.15, CIRCLE = 0.48, CY = 0.02;
// a point on the front of the ball, lifted off it slightly so markings sit on top
const front = (x: number, y: number, lift = 0.02): Vec => [x, y, Math.sqrt(Math.max(0, R * R - x * x - y * y)) + lift];
const loop = (r: number, cy: number): Curve => (t) => front(Math.cos(TAU * t) * r * 0.85, Math.sin(TAU * t) * r + cy, 0.04);
const OUTLINE = [measure((t) => front(Math.cos(TAU * t) * CIRCLE, Math.sin(TAU * t) * CIRCLE + CY), true)];
// the 8: two stacked loops, each drawn as three close rings so it reads thick
const EIGHT = [...[0.105, 0.12, 0.135].map((r) => loop(r, 0.18)), ...[0.137, 0.155, 0.173].map((r) => loop(r, -0.12))].map((c) => measure(c, true));

export const eightBall = (n: number): Shape =>
  assemble(n, [
    { at: (h) => sphereAt(h, R).filter(([x, y, z]) => z < 0 || x * x + (y - CY) ** 2 > (CIRCLE + 0.02) ** 2) }, // with a window for the circle
    { tone: TONE.white, dense: 0.5, at: (h) => lineAt(h, OUTLINE) }, // circle outline
    { tone: TONE.white, dense: 0.8, at: (h) => regionAt(h, ovalBox(0, CY, 0.46, 0.46), oval(0, CY, 0.46, 0.46), (x, y) => front(x, y, 0.01)) }, // circle fill
    { dense: 0.45, at: (h) => lineAt(h, EIGHT) },
  ]);
