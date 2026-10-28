import { HEX_ROW, TAU, lineAt, measure, sphereAt, type Vec } from "../geometry.ts";
import { assemble, type Shape } from "../shape.ts";

// tutor: a lightbulb (an idea clicking).
const BASE_Y0 = -1.25, BASE_Y1 = -0.45;
const baseRadius = (y: number) => (0.36 + Math.max(0, y + 0.75) * 0.6) * (Math.abs(Math.sin(y * 18)) > 0.6 ? 1.06 : 1); // screw ridges

// screw base: rows of dots, each row as far apart as the dots in it
const base = (h: number) => {
  const out: Vec[] = [];
  for (let row = 0, y = BASE_Y0 + h / 2; y < BASE_Y1; row++, y += h * HEX_ROW) {
    const r = baseRadius(y), c = Math.round((TAU * r) / h);
    for (let j = 0; j < c; j++) {
      const a = (TAU * (j + row * 0.5)) / c;
      out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
  }
  return out;
};

const FILAMENT = [measure((t) => [(2 * t - 1) * 0.35, 0.35 + Math.abs(Math.sin((2 * t - 1) * 9)) * 0.25, 0])];

export const bulb = (n: number): Shape =>
  assemble(n, [
    { at: (h) => sphereAt(h, 0.92).map(([x, y, z]): Vec => [x * 0.98, y * 1.03 + 0.4, z * 0.98]) }, // glass
    { at: base },
    { dense: 0.4, at: (h) => lineAt(h, FILAMENT) }, // filament
  ]);
