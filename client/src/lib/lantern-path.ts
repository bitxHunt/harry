import type { Point } from "./moth-path.ts";

// The path that winds from the heading past every lantern. Lengths are px inside the section.

export interface Curve {
  from: Point;
  /** the two points the curve bends towards */
  out: Point;
  into: Point;
  to: Point;
}

interface Route {
  start: Point;
  /** the lanterns, then the end of the path, from top to bottom */
  stops: Point[];
  /** how far the path swings to the side */
  swing: number;
  /** on wide screens the path first runs through the heading: the x it bends towards there */
  headingX?: number;
}

export const lanternPath = ({ start, stops, swing, headingX }: Route): Curve[] =>
  stops.map((to, i) => {
    const from = i === 0 ? start : stops[i - 1];
    const drop = to.y - from.y;
    if (i === 0 && headingX !== undefined) {
      return {
        from,
        out: { x: headingX, y: from.y + drop * 0.36 },
        into: { x: to.x - swing * 0.7, y: to.y - drop * 0.5 },
        to,
      };
    }
    const side = i % 2 === 0 ? 1 : -1;
    return {
      from,
      out: { x: from.x + swing * side, y: from.y + drop * 0.42 },
      into: { x: to.x - swing * side * 0.9, y: to.y - drop * 0.46 },
      to,
    };
  });

const pair = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export const toSvgPath = (curves: Curve[]) =>
  curves.map(({ from, out, into, to }, i) => `${i === 0 ? `M${pair(from)}` : ""}C${pair(out)} ${pair(into)} ${pair(to)}`).join("");

const along = ({ from, out, into, to }: Curve, axis: "x" | "y", t: number) => {
  const u = 1 - t;
  return u ** 3 * from[axis] + 3 * u * u * t * out[axis] + 3 * u * t * t * into[axis] + t ** 3 * to[axis];
};

// Every curve only ever goes down, so halving the gap finds the one place at that height.
// 16 halvings are finer than a tenth of a pixel on any screen.
const HALVINGS = 16;

/** Where the path is at a height. Above or below the path, its nearest end. */
export const pointAtHeight = (curves: Curve[], height: number): Point => {
  const first = curves[0].from;
  if (height <= first.y) return first;
  const curve = curves.find(({ to }) => height < to.y);
  if (!curve) return curves[curves.length - 1].to;
  let low = 0;
  let high = 1;
  for (let i = 0; i < HALVINGS; i++) {
    const middle = (low + high) / 2;
    if (along(curve, "y", middle) < height) low = middle;
    else high = middle;
  }
  return { x: along(curve, "x", high), y: along(curve, "y", high) };
};
