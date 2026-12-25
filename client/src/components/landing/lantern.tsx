import { memo } from "react";
import lanternRed from "@/assets/art/landing/lantern-1.webp";
import lanternGold from "@/assets/art/landing/lantern-2.webp";
import lanternOrange from "@/assets/art/shared/back-to-top.webp";
import type { StyleWithVars } from "@/lib/css-vars";
import type { Lantern as LanternData } from "@/lib/lanterns";
import styles from "./lantern.module.css";

const PAPERS = [lanternOrange, lanternRed, lanternGold];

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
        <svg viewBox="-38 -104 76 112" className={styles.drawing}>
          <image href={PAPERS[lantern.paper]} x="-38" y="-104" width="76" height="112" />
          <path d="M0-19C7-10 6 0 0 0-6 0-7-10 0-19Z" fill="#fff" />
        </svg>
      </div>
    </div>
  );
});
