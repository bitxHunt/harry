import type { ReactNode, Ref } from "react";
import styles from "./scene.module.css";

const WIDTH = 1440;

interface LayerProps {
  /** how far it shifts with the pointer, in drawing units */
  depth?: number;
  color?: string;
  ref?: Ref<SVGSVGElement>;
  children: ReactNode;
}

export const Layer = ({ depth, color, ref, children }: LayerProps) => (
  <svg
    ref={ref}
    viewBox={`0 0 ${WIDTH} 560`}
    className={styles.layer}
    style={{ color, fill: "currentColor" }}
    data-depth={depth === undefined ? undefined : (depth / WIDTH) * 100}
    data-depth-unit="%"
    aria-hidden="true"
  >
    {children}
  </svg>
);
