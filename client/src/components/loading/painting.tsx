import type { SyntheticEvent } from "react";
import { cardPicture } from "./pictures";

interface PaintingProps {
  /** which numbered card picture */
  of: number;
  /** x, y, width and height in drawing units */
  box: [x: number, y: number, width: number, height: number];
}

// A picture that cannot be loaded leaves an empty spot, not the browser's broken picture sign.
const hide = (event: SyntheticEvent<SVGImageElement>) => {
  event.currentTarget.style.visibility = "hidden";
};

export const Painting = ({ of, box: [x, y, width, height] }: PaintingProps) => (
  <image href={cardPicture(of)} x={x} y={y} width={width} height={height} onError={hide} />
);
