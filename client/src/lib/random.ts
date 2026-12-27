const MODULUS = 2147483647;

// The same seed always gives the same numbers, so drawings look alike on every visit.
export const seededRandom = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % MODULUS) / MODULUS;
};
