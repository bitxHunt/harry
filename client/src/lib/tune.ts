// Five staff lines that leave the record player as one point, fan out and wave across the page,
// with notes drifting along them. Everything is worked out from the size of the drawing and a
// time in milliseconds.

export interface TuneSize {
  width: number;
  height: number;
}

export const STAFF_LINES = [0, 1, 2, 3, 4];
/** the staff line each note sits on, from the top */
export const PITCHES = [3, 1, 4, 0, 2, 3, 1, 2];
/** the moment shown when nothing may move */
export const STILL_TIME = 2600;

const STEP = 14;
const CROSSING_MS = 17000;

const middleAt = ({ width, height }: TuneSize, x: number, time: number) => {
  const along = x / width;
  const climb = height * (0.86 - 0.42 * Math.min(1, along * 1.9));
  const wave = Math.sin(along * 8.2 - time / 900) * height * 0.17 * Math.min(1, along * 2.2);
  return climb + wave;
};

const gapAt = ({ width, height }: TuneSize, x: number) => Math.min(1, (x / width) * 3.4) * height * 0.082;

const heightOn = (size: TuneSize, line: number, x: number, time: number) =>
  middleAt(size, x, time) + (line - 2) * gapAt(size, x);

export const staffPath = (size: TuneSize, line: number, time: number) => {
  const point = (x: number) => `${x} ${heightOn(size, line, x, time).toFixed(1)}`;
  let path = `M${point(0)}`;
  for (let x = STEP; x < size.width; x += STEP) path += `L${point(x)}`;
  return `${path}L${point(size.width)}`;
};

export const notePose = (size: TuneSize, note: number, time: number) => {
  const along = (note / PITCHES.length + time / CROSSING_MS) % 1;
  const x = along * size.width;
  const slope = (middleAt(size, x + 8, time) - middleAt(size, x - 8, time)) / 16;
  return {
    x,
    y: heightOn(size, PITCHES[note], x, time),
    angle: slope * 40,
    scale: 0.55 + 0.55 * Math.min(1, along * 2.6),
    // fades in at the record player and out at the edge of the page
    opacity: Math.min(1, along * 9, (1 - along) * 7),
  };
};
