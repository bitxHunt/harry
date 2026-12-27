// Where the moth is at each moment of a flight. Lengths are px on the screen, angles are degrees.

export interface Point {
  x: number;
  y: number;
}
export interface Size {
  width: number;
  height: number;
}
/** A resting place, or the moth itself: its middle, how wide it is and how far it leans. */
export interface Perch extends Point {
  width: number;
  angle: number;
}
export interface Pose extends Perch {
  /** how far the wings are open: 1 is flat, less is half closed */
  wing: number;
}

/** The moth is drawn 540 by 400 units. */
export const MOTH_HEIGHT = 400 / 540;

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const curve = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const smootherStep = (t: number) => t ** 3 * (t * (t * 6 - 15) + 10);

// ---- From the loading card to the name

/** The moth first stirs on the card, then flies. */
export const LIFT_MS = 480;
const FLY_MS = 2000;
export const FLY_IN_MS = LIFT_MS + FLY_MS;

const BEAT_MS = 130;
const CALM_DOWN_MS = 320;

// It swings out over the page and comes down on the name from the upper right.
export const flyInPose = (from: Perch, to: Perch, view: Size, elapsed: number): Pose => {
  const bend = { x: from.x + view.width * 0.2, y: from.y - view.height * 0.42 };
  const approach = { x: to.x + Math.min(view.width * 0.16, 220), y: to.y - view.height * 0.2 };
  const along = (axis: "x" | "y", t: number) => curve(from[axis], bend[axis], approach[axis], to[axis], t);

  const stir = Math.min(1, elapsed / LIFT_MS);
  const flown = clamp((elapsed - LIFT_MS) / FLY_MS, 0, 1);
  const t = easeInOut(flown);
  const ahead = easeInOut(Math.min(1, flown + 0.02));

  const lifted = from.width * (1 + 0.1 * Math.sin((stir * Math.PI) / 2));
  const width = mix(lifted, to.width, t ** 0.8);
  const flutter = Math.sin(elapsed / 95) * 0.022 * width * stir * (1 - t);
  const lean = clamp((along("x", ahead) - along("x", t)) * 0.55, -32, 32) * stir * (1 - t);

  // the wings slow to a stop as it touches down, so nothing snaps into place
  const strength = clamp((FLY_IN_MS - elapsed) / CALM_DOWN_MS, 0, 1);
  const beat = 0.71 + 0.31 * Math.cos((Math.PI * elapsed) / BEAT_MS);

  return {
    x: along("x", t),
    y: along("y", t) + flutter,
    width,
    angle: mix(from.angle, 0, t) + lean + to.angle * t * t,
    wing: mix(1, beat, strength),
  };
};

const FLY_IN_FRAMES = 160;

export const flyInPoses = (from: Perch, to: Perch, view: Size) =>
  Array.from({ length: FLY_IN_FRAMES + 1 }, (_, i) => flyInPose(from, to, view, (i / FLY_IN_FRAMES) * FLY_IN_MS));

// ---- From one resting place to the next

export interface Trip {
  from: Perch;
  /** how wide it is and how far it leans once it has landed */
  landed: Pick<Perch, "width" | "angle">;
  distance: number;
  duration: number;
  /** 1 when flying to the right, -1 to the left */
  side: number;
}

// A place that has scrolled away: start from just outside the edge of the screen.
export const nearScreen = <P extends Point>(point: P, view: Size): P => ({
  ...point,
  x: clamp(point.x, -50, view.width + 50),
  y: clamp(point.y, -50, view.height + 50),
});

export const planTrip = (from: Perch, to: Perch): Trip => {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    from,
    landed: { width: to.width, angle: to.angle },
    distance,
    duration: Math.min(2100, 1000 + distance * 0.9),
    side: to.x > from.x ? 1 : -1,
  };
};

// Where the place is now is passed in every time, because the page may scroll under a flying moth.
export const tripPose = ({ from, landed, distance, duration, side }: Trip, to: Point, elapsed: number): Pose => {
  const q = clamp(elapsed / duration, 0, 1);
  const t = smootherStep(q);
  const arch = Math.min(170, 60 + distance * 0.2);
  const airborne = Math.sin(Math.PI * q);
  // the wings beat slower towards the end, and settle flat
  const beat = 1 - Math.cos(duration * q * (1 - 0.35 * q) * 0.034);

  return {
    x: curve(from.x, from.x + side * distance * 0.1, to.x - side * 70, to.x, t) + Math.sin(elapsed / 210) * 9 * airborne,
    y: curve(from.y, from.y - arch * 0.5, to.y - arch, to.y, t) + Math.sin(elapsed / 105) * 7 * airborne,
    width: mix(from.width, landed.width, t),
    angle: mix(from.angle, landed.angle, t) + side * 24 * airborne,
    wing: 1 - 0.31 * beat * Math.min(1, (1 - q) * 5),
  };
};

// ---- Which place to rest at

const OUT_OF_SIGHT = 9;
// how much better another place must be before the moth bothers to move
const LAZINESS = 0.22;

// Best is a little above the middle of the screen, where people read.
const discomfort = (height: number) => (height < 0.04 || height > 0.93 ? OUT_OF_SIGHT : Math.abs(height - 0.4));

/** Heights are shares of the screen, 0 at the top. Returns the index of the place to be at. */
export const choosePlace = (heights: number[], current: number) => {
  let best = current;
  let lowest = current in heights ? discomfort(heights[current]) - LAZINESS : OUT_OF_SIGHT;
  heights.forEach((height, i) => {
    const cost = discomfort(height);
    if (i === current || cost >= OUT_OF_SIGHT || cost >= lowest) return;
    best = i;
    lowest = cost;
  });
  return best;
};
