import type { MouseEvent } from "react";
import body from "@/assets/art/card/card-09.webp";
import leftWing from "@/assets/art/card/card-08.webp";
import rightWing from "@/assets/art/card/card-07.webp";

const WING = { x: 2, y: -207.4, width: 271.7, height: 363.8 };

/** The moth around 0,0. The wings are marked data-wing and fold towards the body with scaleX. */
export const MothShape = ({ wingClass }: { wingClass?: string }) => (
  <>
    <g data-wing className={wingClass}>
      <image href={rightWing} {...WING} />
    </g>
    <g transform="scale(-1 1)">
      <g data-wing className={wingClass}>
        <image href={leftWing} {...WING} />
      </g>
    </g>
    <image href={body} x="-116.1" y="-233.7" width="232.5" height="404.6" />
  </>
);

interface MothDrawingProps {
  className?: string;
  wingClass?: string;
  onClick?: (event: MouseEvent<SVGSVGElement>) => void;
}

export const MothDrawing = ({ className, wingClass, onClick }: MothDrawingProps) => (
  <svg viewBox="-270 -225 540 400" className={className} onClick={onClick}>
    <MothShape wingClass={wingClass} />
  </svg>
);
