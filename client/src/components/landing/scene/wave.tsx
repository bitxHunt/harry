import styles from "./wave.module.css";

interface WaveProps {
  /** the shoulder */
  x: number;
  y: number;
  thickness: number;
  scale?: number;
  /** seconds to wait before the arm goes up */
  delay?: number;
  onDone?: () => void;
}

// An arm that swings up from the side, waves, and goes back down.
export const Wave = ({ x, y, thickness, scale = 1, delay = 0, onDone }: WaveProps) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className={styles.wave} style={{ animationDelay: `${delay}s` }} onAnimationEnd={onDone}>
      <path
        d="M0 0 7.5-5 9-20"
        fill="none"
        stroke="currentColor"
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="-21.5" r={thickness * 0.8} />
    </g>
  </g>
);
