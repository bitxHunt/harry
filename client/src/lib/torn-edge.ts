import { seededRandom } from "./random.ts";

/** Torn edges are drawn this size, then stretched over the full width of the page. */
export const TORN_WIDTH = 1440;
export const TORN_HEIGHT = 74;

interface Tear {
  seed: number;
  /** height of the straight side, just outside the drawing so no gap can show */
  straight: number;
  /** where the tear begins, on the right */
  begin: number;
  /** the slow wave the tear follows */
  middle: number;
  wave: number;
  waveLength: number;
  waveShift: number;
  /** how far a jag may stick out from the wave */
  jag: number;
}

const DARK_ABOVE: Tear = { seed: 1652385676, straight: 0, begin: 34, middle: 30, wave: 13, waveLength: 190, waveShift: 0, jag: 17 };
const DARK_BELOW: Tear = { seed: 1868764827, straight: 75, begin: 40, middle: 28, wave: 12, waveLength: 150, waveShift: 2, jag: 16 };

const tear = ({ seed, straight, begin, middle, wave, waveLength, waveShift, jag }: Tear) => {
  const random = seededRandom(seed);
  let path = `M0 ${straight}H${TORN_WIDTH}V${begin}`;
  for (let x = TORN_WIDTH; x > 0; ) {
    x -= 5 + random() * 26;
    const y = middle + Math.sin(x / waveLength + waveShift) * wave + random() * jag;
    path += `L${Math.max(0, x).toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${path}V${straight}Z`;
};

/** The dark page ends here, above the paper; or it begins again, below it. */
export const tornEdges = { above: tear(DARK_ABOVE), below: tear(DARK_BELOW) };
