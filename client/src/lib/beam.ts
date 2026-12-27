import type { Point } from "./moth-path.ts";

// The light from the projector's lens to the screen. Lengths are px inside the layer it is drawn on.

export interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Mote extends Point {
  size: number;
  /** how far into its drift it starts, in seconds */
  start: number;
}

export interface Beam {
  /** SVG path of the light */
  path: string;
  /** the light fades from the lens to the middle of the lit edge */
  from: Point;
  to: Point;
  motes: Mote[];
}

const MOTES = 16;
export const MOTE_DRIFT_S = 7;

const between = (a: Point, b: Point, share: number): Point => ({
  x: a.x + (b.x - a.x) * share,
  y: a.y + (b.y - a.y) * share,
});
const pair = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The screen stands to the right of the projector, or below it on narrow pages. */
export const beamBetween = (lens: Edges, screen: Edges, screenIsBelow: boolean): Beam => {
  const x = lens.left + (lens.right - lens.left) * 0.6;
  const from = { x, y: (lens.top + lens.bottom) / 2 };
  const [first, last] = screenIsBelow
    ? [
        { x: screen.right, y: screen.top },
        { x: screen.left + (screen.right - screen.left) * 0.3, y: screen.top },
      ]
    : [
        { x: screen.left, y: screen.top },
        { x: screen.left, y: screen.bottom },
      ];
  const corners = [{ x, y: lens.top + 4 }, first, last, { x, y: lens.bottom - 4 }];
  return {
    path: `M${corners.map(pair).join("L")}Z`,
    from,
    to: between(first, last, 0.5),
    motes: Array.from({ length: MOTES }, (_, i) => ({
      ...between(from, between(first, last, 0.2 + ((i * 0.37) % 1) * 0.6), 0.15 + (i % 8) * 0.1),
      size: 2 + (i % 3) * 1.2,
      start: (i * 1.3) % MOTE_DRIFT_S,
    })),
  };
};
