import type { ReactNode, Ref } from "react";
import { profile } from "@/data";
import { CardArt } from "./card-art";
import { Painting } from "./painting";
import styles from "./fact-card.module.css";

export interface Fact {
  title: string;
  /** shown on the upper left half */
  left: string;
  /** shown on the lower right half */
  right: string;
}

// Uncovers its content from left to right: a window slides in while what is inside stays still.
const Wipe = ({ className, children }: { className: string; children: ReactNode }) => (
  <div className={`${styles.wipe} ${className}`}>
    <div>{children}</div>
  </div>
);

interface FactCardProps {
  fact: Fact;
  mothBox?: Ref<SVGRectElement>;
}

export const FactCard = ({ fact, mothBox }: FactCardProps) => (
  <div className={`bg-paper-sheet ${styles.card}`}>
    <div className={styles.frame} />
    <svg viewBox="0 0 1440 200" className={styles.skyline} aria-hidden="true">
      <Painting of={1} box={[-10, -13, 1460, 223.5]} />
    </svg>
    <CardArt mothBox={mothBox} />

    <div className={styles.flag}>
      <Wipe className={styles.wipeFlag}>
        <svg viewBox="0 0 393 90">
          <Painting of={33} box={[-30, -5.7, 432, 102]} />
          <text x="60" y="61">
            Field notes
          </text>
        </svg>
      </Wipe>
    </div>
    <div className={`${styles.words} ${styles.left}`}>
      <Wipe className={styles.wipeLeft}>
        <b className={styles.title}>{fact.title}</b>
        <p>{fact.left}</p>
      </Wipe>
    </div>
    <div className={`${styles.words} ${styles.right}`}>
      <Wipe className={styles.wipeRight}>
        <p>{fact.right}</p>
      </Wipe>
    </div>
    <div className={styles.signature}>
      <Wipe className={styles.wipeSignature}>
        {profile.name}
        <i className={styles.underline} />
      </Wipe>
    </div>
    <svg viewBox="-30 -30 60 60" className={styles.seal} aria-hidden="true">
      <Painting of={34} box={[-37, -37.9, 75, 76.4]} />
      <text y="10">{profile.nickname[0]}</text>
    </svg>
  </div>
);
