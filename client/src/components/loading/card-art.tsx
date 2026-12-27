import type { Ref } from "react";
import { MothShape } from "@/components/moth/moth-drawing";
import { Keepsakes } from "./keepsakes";
import { Painting } from "./painting";
import styles from "./card-art.module.css";

const VIEW = "-500 -500 1000 1000";

interface CardArtProps {
  /** an empty box exactly around the moth, to know where it takes off */
  mothBox?: Ref<SVGRectElement>;
}

// The diagram: 1000 units tall, centred on the tear, running off the sides. The drafting lines
// have a drawing of their own, so that drawing them on never repaints the pictures.
export const CardArt = ({ mothBox }: CardArtProps) => (
  <div className={styles.art} aria-hidden="true">
    <svg viewBox={VIEW} className={styles.sheet}>
      <g className={styles.drafting}>
        <circle pathLength="1" r="432" className={styles.band} />
        <circle pathLength="1" r="456" />
        <circle pathLength="1" cx="-760" cy="330" r="300" />
        <circle pathLength="1" cx="800" cy="250" r="380" />
        <circle pathLength="1" cx="430" cy="-430" r="150" />
        <path pathLength="1" d="M400-180 1200-540" />
        <path pathLength="1" d="M-1200 540-400 180" />
      </g>
    </svg>
    <svg viewBox={VIEW} className={styles.sheet}>
      <path
        d="M-1300 0H1300M0-600V600M-560 250 590-275"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeDasharray="1 13"
        strokeLinecap="round"
        opacity=".7"
      />
      <Painting of={2} box={[-360, -360, 720.7, 720.7]} />
      <g className={styles.arrows}>
        <Painting of={3} box={[-293.1, -372.3, 586.7, 106.7]} />
      </g>
      <Painting of={4} box={[-960.9, -500.9, 1922.2, 1007.4]} />

      <Painting of={5} box={[-316, -316, 632.6, 632.6]} />
      <circle r="205" fill="none" stroke="var(--mid)" strokeWidth="2" strokeDasharray="4 10" opacity=".7" />
      <Painting of={6} box={[-294, -294, 588.1, 588.1]} />
      <g className={styles.moth}>
        <rect ref={mothBox} x="-270" y="-225" width="540" height="400" fill="none" />
        <MothShape wingClass={styles.wing} />
      </g>
      <Painting of={10} box={[-321.7, -319.7, 647.4, 638.5]} />

      <Keepsakes />
    </svg>
  </div>
);
