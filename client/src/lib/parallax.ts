const FRAME = 1000 / 60;
const PER_FRAME = 0.09;

// One step of the glide towards the pointer: 9% of the way for every 1/60 s that passed, so it
// feels the same on any screen. Snaps to the target when the rest is too small to see.
export const glide = (at: number, to: number, elapsed: number) => {
  const next = at + (to - at) * (1 - (1 - PER_FRAME) ** (elapsed / FRAME));
  return Math.abs(to - next) < 0.002 ? to : next;
};
