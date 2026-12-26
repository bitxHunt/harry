/** The middle of a group of blossoms, as shares of the picture's width and height. */
export type Blossom = readonly [across: number, down: number];

export interface PetalFall {
  left: string;
  top: string;
  frames: { transform: string; opacity: number; offset?: number }[];
  timing: { duration: number; delay: number };
}

const PETALS = 8;

const around = (random: () => number, spread: number) => (random() - 0.5) * spread;

/** Petals for one shake. Each leaves from a blossom, never from bare wood, and drifts down 200px. */
export const petalsFrom = (blossoms: readonly Blossom[], random: () => number = Math.random): PetalFall[] =>
  Array.from({ length: PETALS }, (_, i) => {
    const [across, down] = blossoms[i % blossoms.length];
    const drift = around(random, 70);
    const tilt = around(random, 200);
    return {
      left: `calc(${across * 100}% + ${around(random, 22) - 4}px)`,
      top: `calc(${down * 100}% + ${around(random, 12)}px)`,
      frames: [
        { transform: `rotate(${tilt}deg)`, opacity: 1 },
        { transform: `translate(${drift}px, 80px) rotate(${tilt + 150}deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${drift * 0.3}px, 200px) rotate(${tilt + 330}deg)`, opacity: 0 },
      ],
      timing: { duration: 2300 + random() * 900, delay: random() * 300 },
    };
  });
