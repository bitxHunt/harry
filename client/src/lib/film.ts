// How scrolling winds the film. Progress runs from 0, when the film fills the screen, to 1, when
// the page moves on. Every frame gets the same share of it.

export interface FilmPosition {
  /** the frame on the screen; 1.5 is halfway from the second to the third */
  at: number;
  /** how strongly light leaks onto the film while it rolls, 0 to 1 */
  leak: number;
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

// A frame holds still for this share of its turn, then rolls on, then holds again.
const HOLD = 0.28;
const ROLL = 1 - 2 * HOLD;

export const filmPosition = (progress: number, frames: number): FilmPosition => {
  const turn = clamp(progress * frames - 0.5, 0, frames - 1);
  const from = clamp(Math.floor(turn), 0, Math.max(0, frames - 2));
  const rolled = clamp((turn - from - HOLD) / ROLL, 0, 1);
  return {
    at: from + rolled * rolled * (3 - 2 * rolled),
    leak: 4 * rolled * (1 - rolled) * 0.85,
  };
};

/** The progress at which a frame sits still in the middle of its turn. */
export const progressOfFrame = (frame: number, frames: number) => (frame + 0.5) / frames;

const USUAL_FRAME_MS = 1000 / 60;

/** One step of the film catching up with the page: a fifth of the way each 60th of a second. */
export const windTowards = (progress: number, aim: number, elapsed = USUAL_FRAME_MS) => {
  const left = aim - progress;
  return Math.abs(left) < 0.0006 ? aim : progress + left * (1 - 0.8 ** (elapsed / USUAL_FRAME_MS));
};

/** Whether projector, screen and film strip fit on one screen of this size. */
export const filmFits = (width: number, height: number) => height >= (width > 900 ? 560 : 700);
