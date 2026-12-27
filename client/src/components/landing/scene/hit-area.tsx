import type { MouseEvent } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./scene.module.css";

interface HitAreaProps {
  x: number;
  y: number;
  width: number;
  height: number;
  round?: boolean;
  onHit: (event: MouseEvent<SVGRectElement>) => void;
}

// An invisible shape that travels with a drawing, so the browser itself finds what was clicked.
// Every answer to a click is a movement, so there is nothing to click with reduced motion.
export const HitArea = ({ round, onHit, ...box }: HitAreaProps) => {
  const still = useReducedMotion();
  if (still) return null;
  return (
    <rect
      {...box}
      rx={round ? box.width / 2 : undefined}
      ry={round ? box.height / 2 : undefined}
      className={styles.hit}
      onClick={(event) => {
        event.stopPropagation();
        onHit(event);
      }}
    />
  );
};
