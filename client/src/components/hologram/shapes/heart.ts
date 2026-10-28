import { HEX_ROW, heartCurve, measure, type Vec } from "../geometry.ts";
import { assemble, type Shape } from "../shape.ts";

// care: a puffy 3D heart, drawn as stacked heart outlines that shrink toward the front and back.
const DEPTH = 0.55, SIZE = 1.5 / 17, LIFT = 0.15;
// one outline, measured once: every layer is a scaled copy, and scaling keeps the spacing even
const OUTLINE = measure((t) => {
  const [x, y] = heartCurve(t);
  return [x * SIZE, y * SIZE, 0];
}, true);

const layers = (h: number) => {
  const count = Math.max(3, Math.round((2 * DEPTH) / (h * HEX_ROW)));
  return Array.from({ length: count }, (_, l) => {
    const z = DEPTH * ((2 * (l + 0.5)) / count - 1);
    const s = Math.sqrt(1 - (z / DEPTH) ** 2);
    return OUTLINE.take(Math.round((OUTLINE.length * s) / h)).map(([x, y]): Vec => [x * s, y * s + LIFT, z]);
  }).flat();
};

export const heart = (n: number): Shape => assemble(n, [{ at: layers }]);
