import { cardPicture } from "./pictures";

interface PaintingProps {
  /** which numbered card picture */
  of: number;
  /** x, y, width and height in drawing units */
  box: [x: number, y: number, width: number, height: number];
}

export const Painting = ({ of, box: [x, y, width, height] }: PaintingProps) => (
  <image href={cardPicture(of)} x={x} y={y} width={width} height={height} />
);
