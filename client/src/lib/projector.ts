// How the projector's moving parts stand at a point of the film. Lengths are units of its drawing,
// which is 430 by 580.

/** How big the winds of film are drawn; they are only ever scaled from there. */
export const WIND_RADIUS = 60;

const FULL = 66;
const EMPTY = 38;

/** Part of a circle that film runs along between a reel and the projector. */
export interface FilmLoop {
  x: number;
  y: number;
  radius: number;
  /** where on the circle the film leaves the reel, in degrees */
  start: number;
  /** the dashes that go around the whole circle */
  dashes: number;
}

export const LOOPS = {
  left: { x: 149.5, y: 135.7, radius: 81.4, start: 192.6, dashes: 43 },
  right: { x: 426.6, y: 83.9, radius: 238.2, start: 173.2, dashes: 125 },
} satisfies Record<string, FilmLoop>;

const rotate = (degrees: number) => `rotate(${degrees.toFixed(2)}deg)`;
const wind = (radius: number) => `scale(${(radius / WIND_RADIUS).toFixed(4)})`;

export const projectorPose = (progress: number) => {
  const turn = progress * 1080;
  const pulled = turn * 0.9;
  const runAlong = ({ radius }: FilmLoop) => rotate((-pulled / (2 * Math.PI * radius)) * 360);
  return {
    leftReel: rotate(turn),
    rightReel: rotate(turn * 1.15),
    leftWind: wind(FULL - progress * (FULL - EMPTY)),
    rightWind: wind(EMPTY + progress * (FULL - EMPTY)),
    leftLoop: runAlong(LOOPS.left),
    rightLoop: runAlong(LOOPS.right),
    dial: rotate(turn * 0.5),
    crank: rotate(turn * 2),
  };
};

export type ProjectorPart = keyof ReturnType<typeof projectorPose>;
