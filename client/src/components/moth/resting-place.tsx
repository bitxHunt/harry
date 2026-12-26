import { useEffect, useRef } from "react";
import { flutter } from "./flutter";
import { useMoth } from "./moth-context";
import { MothDrawing } from "./moth-drawing";
import styles from "./moth.module.css";

interface RestingPlaceProps {
  /** sets left, top, width and rotate; the parent must be positioned */
  className?: string;
  /** where the moth first lands */
  home?: boolean;
}

// Marks a spot where the moth may rest. While it is here the element carries data-resting, so a
// branch can answer the landing in CSS: .branch:has([data-resting]) { animation: dip … }
export const RestingPlace = ({ className = "", home = false }: RestingPlaceProps) => {
  const place = useRef<HTMLSpanElement>(null);
  const guide = useMoth();

  useEffect(() => (place.current ? guide.addPlace(place.current, home) : undefined), [guide, home]);

  return (
    <span ref={place} className={`${styles.place} ${className}`} aria-hidden="true">
      <MothDrawing
        className={`${styles.drawing} ${styles.resting}`}
        wingClass={styles.wing}
        onClick={(event) => {
          event.stopPropagation();
          flutter(event.currentTarget);
        }}
      />
    </span>
  );
};
