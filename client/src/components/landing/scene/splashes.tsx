import type { Ref } from "react";
import { Layer } from "./layer";
import styles from "./scene.module.css";

export interface Splash {
  id: number;
  x: number;
  y: number;
}

interface SplashesProps {
  ref: Ref<SVGSVGElement>;
  splashes: Splash[];
  onGone: (id: number) => void;
}

export const Splashes = ({ ref, splashes, onGone }: SplashesProps) => (
  <Layer ref={ref}>
    {splashes.map(({ id, x, y }) => (
      <g key={id} transform={`translate(${x} ${y})`}>
        <ellipse rx="80" ry="16" className={`${styles.ring} ${styles.splash}`} />
        <ellipse
          rx="52"
          ry="10"
          className={`${styles.ring} ${styles.splash}`}
          style={{ animationDelay: ".35s" }}
          onAnimationEnd={() => onGone(id)}
        />
      </g>
    ))}
  </Layer>
);
