export type LanternKind = "tiny" | "far" | "near" | "released";

export interface Lantern {
  /** how far across the sky, in percent */
  x: number;
  size: number;
  /** seconds to rise from the lake to the top */
  rise: number;
  /** seconds already spent rising when the page opens */
  start: number;
  /** which of the three paper colours */
  paper: number;
  strength: number;
  kind: LanternKind;
}

interface Field {
  count: number;
  offset: number;
  size: [min: number, max: number];
  rise: [fastest: number, slowest: number];
  strength: number;
  kind: LanternKind;
}

const round = (value: number) => Number(value.toFixed(1));

// Fills the sky evenly: each step lands in the widest gap left, in both place and height.
// Lanterns behind the words on the left are smaller and fainter.
export const lanternField = ({ count, offset, size, rise, strength, kind }: Field): Lantern[] =>
  Array.from({ length: count }, (_, i) => {
    const across = (offset + i * 0.7549) % 1;
    const height = (offset * 1.7 + i * 0.5698) % 1;
    const near = (i * 0.618) % 1;
    const seconds = rise[1] - (rise[1] - rise[0]) * near;
    const behindWords = across < 0.46;
    return {
      x: round(1 + across * 98),
      size: round(size[0] + (size[1] - size[0]) * near * (behindWords ? 0.6 : 1)),
      rise: round(seconds),
      start: round(height * seconds),
      paper: i % 3,
      strength: behindWords ? strength * 0.72 : strength,
      kind,
    };
  });
