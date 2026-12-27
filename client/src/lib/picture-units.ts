import type { CSSProperties } from "react";

// Moving pictures are built from parts placed in units of the picture, so they keep their places
// at any size. The picture sets --unit to the length of one.

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const units = (value: number) => `calc(${value} * var(--unit))`;

export const place = ({ x, y, width, height }: Box): CSSProperties => ({
  left: units(x),
  top: units(y),
  width: units(width),
  height: units(height),
});
