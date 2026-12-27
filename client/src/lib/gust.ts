// How far a tree leans at each step of a gust, as a share of the first lean.
const SWINGS = [0, 1, -0.75, 0.55, -0.35, 0.18, 0];

export const swayFrames = (degrees: number) =>
  SWINGS.map((share) => ({ rotate: `${share * degrees}deg`, easing: "ease-in-out" }));

// The wind reaches trees further away later, but never makes anyone wait long.
export const gustDelay = (distance: number, lag: number, longest: number) => Math.min(longest, distance * 0.5 + lag);
