import { everywhere, line, lineAt, measure, pair, regionAt } from "../geometry.ts";
import { assemble, type Shape } from "../shape.ts";

/*
  pm: a suspension bridge (connecting clients, design and engineering). Almost all lines,
  so it draws half the particles to keep the cables and hangers airy.
*/
const L = 1.85; // half span
const TOWER_X = 1.05, DECK_Y = -0.45, TOP_Y = 1.0, SIDE = 0.22, HANGER_GAP = 0.18;

// main cable: sags between the towers, runs down to anchors at each end
const cableY = (x: number) => {
  const ax = Math.abs(x);
  if (ax <= TOWER_X) return DECK_Y + 0.12 + (TOP_Y - DECK_Y - 0.12) * (ax / TOWER_X) ** 2;
  return TOP_Y - (TOP_Y - DECK_Y) * ((ax - TOWER_X) / (L - TOWER_X));
};
const SIDES = [-SIDE, SIDE];
const TOWERS = [-TOWER_X, TOWER_X];
const HANGERS = Array.from({ length: Math.floor(L / HANGER_GAP) * 2 + 1 }, (_, m) => (m - Math.floor(L / HANGER_GAP)) * HANGER_GAP);

// every line in the bridge, measured once
const RAILINGS = [-0.26, 0.26].map((z) => measure(line([-L, DECK_Y + 0.08, z], [L, DECK_Y + 0.08, z])));
// tower legs: each leg a thin column of four lines, from the pier to above the cable
const LEGS = TOWERS.flatMap((tx) =>
  SIDES.flatMap((z) => [-0.05, 0.05].flatMap((dx) => [-0.035, 0.035].map((dz) => measure(line([tx + dx, -1.1, z + dz], [tx + dx, TOP_Y + 0.15, z + dz]))))),
);
const BRACES = TOWERS.flatMap((tx) => [0.1, 0.7].map((y) => measure(line([tx, y, -SIDE], [tx, y, SIDE]))));
const CABLES = SIDES.map((z) => measure((t) => [-L + 2 * L * t, cableY(-L + 2 * L * t), z]));
const HANGER_LINES = SIDES.flatMap((z) => HANGERS.map((x) => measure(line([x, DECK_Y, z], [x, cableY(x), z]))));
const WATERLINE = [measure(line([-L, -1.2, 0], [L, -1.2, 0]))];

export const bridge = (n: number): Shape =>
  assemble(
    n,
    [
      // deck: a flat slab with railings
      { at: (h) => regionAt(h, [-L, L, -0.26, 0.26], everywhere, (x, z) => [x, DECK_Y, z]) },
      { at: (h) => lineAt(h, RAILINGS) },
      // piers at the waterline under each tower
      { at: (h) => pair((s) => regionAt(h, [-0.16, 0.16, -0.32, 0.32], everywhere, (x, z) => [s * TOWER_X + x, -1.15, z])) },
      { at: (h) => lineAt(h, LEGS) },
      { at: (h) => lineAt(h, BRACES) }, // cross braces
      { dense: 0.6, at: (h) => lineAt(h, CABLES) }, // main cables, the hero lines
      { at: (h) => lineAt(h, HANGER_LINES) },
      { at: (h) => lineAt(h, WATERLINE) }, // a faint waterline under the deck
    ],
    { visible: 0.5 },
  );
