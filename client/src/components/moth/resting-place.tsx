import { useEffect, useEffectEvent, useRef } from "react";
import { flutter } from "./flutter";
import { useMoth } from "./moth-context";
import { MothDrawing } from "./moth-drawing";
import styles from "./moth.module.css";

interface RestingPlaceProps {
  /** sets left, top, width and rotate; the parent must be positioned */
  className?: string;
  /** where the moth first lands */
  home?: boolean;
  onLand?: () => void;
}

// Marks a spot where the moth may rest. While it is here the element carries data-resting, so a
// branch can answer the landing in CSS: .branch:has([data-resting]) { animation: dip … }
export const RestingPlace = ({ className = "", home = false, onLand }: RestingPlaceProps) => {
  const place = useRef<HTMLSpanElement>(null);
  const guide = useMoth();
  const landed = useEffectEvent(() => onLand?.());

  useEffect(
    () => (place.current ? guide.addPlace(place.current, home, () => landed()) : undefined),
    [guide, home],
  );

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
