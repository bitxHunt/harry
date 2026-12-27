import { memo } from "react";
import { LANTERN_VIEW_BOX, LanternPicture } from "@/components/shared/lantern-picture";
import type { StyleWithVars } from "@/lib/css-vars";
import type { Lantern as LanternData } from "@/lib/lanterns";
import styles from "./lantern.module.css";

interface LanternProps {
  lantern: LanternData;
  /** px from the bottom of the section; a released lantern starts where the click was */
  bottom?: number;
  onGone?: () => void;
}

export const Lantern = memo(({ lantern, bottom, onGone }: LanternProps) => {
  const style: StyleWithVars = {
    "--size": lantern.size,
    "--rise": `${lantern.rise}s`,
    "--start": `${lantern.start}s`,
    "--strength": lantern.strength,
    left: `${lantern.x}%`,
    bottom,
  };
  return (
    <div
      className={`${styles.lantern} ${styles[lantern.kind]}`}
      style={style}
      onAnimationEnd={onGone && ((e) => e.target === e.currentTarget && onGone())}
    >
      <div className={styles.sway}>
        <svg viewBox={LANTERN_VIEW_BOX} className={styles.drawing}>
          <LanternPicture paper={lantern.paper} />
        </svg>
      </div>
    </div>
  );
});
