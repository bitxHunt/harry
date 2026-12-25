import { memo, useState } from "react";
import boat from "@/assets/art/landing/boat.webp";
import cup from "@/assets/art/landing/cup.webp";
import { HitArea } from "./hit-area";
import { Layer } from "./layer";
import { Wave } from "./wave";
import scene from "./scene.module.css";
import styles from "./water-lights.module.css";

interface CandleCupProps {
  x: number;
  y: number;
  scale: number;
  /** seconds, so the cups do not bob together */
  offset: number;
}

const CUPS: CandleCupProps[] = [
  { x: 250, y: 520, scale: 0.62, offset: 1 },
  { x: 372, y: 536, scale: 0.86, offset: 2.4 },
  { x: 498, y: 512, scale: 0.55, offset: 0.6 },
  { x: 812, y: 522, scale: 0.7, offset: 1.8 },
  { x: 925, y: 544, scale: 0.95, offset: 3 },
  { x: 1040, y: 516, scale: 0.6, offset: 0.3 },
  { x: 1176, y: 536, scale: 0.86, offset: 2 },
  { x: 1290, y: 515, scale: 0.58, offset: 1.2 },
];

// A little leaf cup with a candle. Only the nearer ones make rings on the water.
const CandleCup = ({ x, y, scale, offset }: CandleCupProps) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {scale > 0.65 && (
      <>
        <ellipse className={scene.ring} cy="4" rx="66" ry="13" style={{ animationDelay: `${-offset * 1.7}s` }} />
        <ellipse className={scene.ring} cy="4" rx="66" ry="13" style={{ animationDelay: `${-offset * 1.7 - 2.8}s` }} />
      </>
    )}
    <g className={styles.bob} style={{ animationDelay: `${-offset}s` }}>
      <circle cy="-8" r="34" fill="url(#candle-halo)" />
      <image href={cup} x="-32" y="-17.9" width="63.5" height="37" />
      <path className={styles.flame} d="M0-26C7-16 5-7 0-7-5-7-7-16 0-26Z" fill="#fff0bd" />
    </g>
  </g>
);

const Boat = () => {
  const [waving, setWaving] = useState(false);
  return (
    <g className={styles.boat}>
      <g transform="translate(646 551)">
        <ellipse className={scene.ring} rx="150" ry="13" />
        <ellipse className={scene.ring} rx="150" ry="13" style={{ animationDelay: "-2.8s" }} />
      </g>
      <circle cx="573" cy="505" r="34" fill="url(#candle-halo)" />
      <g transform="translate(573 517) scale(.22)">
        <path
          d="M-24 0C-25-28-31-58-33-82-33-92-24-96-11-97L3-101C16-98 31-97 33-86 32-60 26-28 24 0Z"
          fill="url(#boat-lantern-paper)"
        />
        <path d="M-24 0C-25-28-31-58-33-82L33-86C32-60 26-28 24 0Z" fill="url(#boat-lantern-light)" />
      </g>
      <image href={boat} x="532.6" y="440.5" width="221.7" height="131.7" />
      <g transform="translate(640 541) scale(1.16)">
        {!waving && (
          <path
            d="M4-47 14.4-41 24.8-46.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {waving && <Wave x={3} y={-47} thickness={3.1} scale={1.05} onDone={() => setWaving(false)} />}
        <HitArea x={-18} y={-76} width={50} height={78} onHit={() => setWaving(true)} />
      </g>
    </g>
  );
};

export const WaterLights = memo(() => (
  <Layer depth={-24} color="var(--color-ink)">
    <defs>
      <radialGradient id="candle-halo">
        <stop stopColor="#ffdf8a" stopOpacity=".85" />
        <stop offset=".45" stopColor="#ffc45c" stopOpacity=".34" />
        <stop offset="1" stopColor="#ffb84a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="boat-lantern-paper" x1="0" y1="1" x2="0" y2="0">
        <stop stopColor="#ffdd86" />
        <stop offset=".5" stopColor="#f5a83e" />
        <stop offset="1" stopColor="#c8691f" />
      </linearGradient>
      <radialGradient id="boat-lantern-light" gradientUnits="userSpaceOnUse" cx="0" cy="-10" r="62">
        <stop stopColor="#fffbe0" />
        <stop offset=".4" stopColor="#ffe695" stopOpacity=".75" />
        <stop offset="1" stopColor="#ffc861" stopOpacity="0" />
      </radialGradient>
    </defs>
    {CUPS.map((props) => (
      <CandleCup key={props.x} {...props} />
    ))}
    <Boat />
  </Layer>
));
