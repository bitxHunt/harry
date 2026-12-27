import { useRef, useState, type MouseEvent } from "react";
import candleCup from "@/assets/art/contact/candle-cup.webp";
import lilyPads from "@/assets/art/contact/lily-pads.webp";
import lotusBack from "@/assets/art/contact/lotus-back.webp";
import lotusBud from "@/assets/art/contact/lotus-bud.webp";
import lotusFront from "@/assets/art/contact/lotus-front.webp";
import water from "@/assets/art/contact/water.webp";
import { RestingPlace } from "@/components/moth/resting-place";
import { useNearScreen } from "@/hooks/useNearScreen";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDrift } from "./use-drift";
import styles from "./pond.module.css";

const CUP = { src: candleCup, width: 400, height: 260 };

interface Floating {
  place: string;
  picture: { src: string; width: number; height: number };
  kind: "candle" | "blossom" | "leaves";
  /** seconds into its movement, so nothing moves together */
  ahead: number;
}

// Far to near.
const FLOATING: Floating[] = [
  { place: styles.candleFar, picture: CUP, kind: "candle", ahead: 1 },
  { place: styles.bud, picture: { src: lotusBud, width: 440, height: 680 }, kind: "blossom", ahead: 3 },
  { place: styles.candleMiddle, picture: CUP, kind: "candle", ahead: 0.4 },
  { place: styles.lotusBack, picture: { src: lotusBack, width: 1000, height: 660 }, kind: "blossom", ahead: 1.7 },
  { place: styles.leaves, picture: { src: lilyPads, width: 1120, height: 440 }, kind: "leaves", ahead: 0.9 },
  { place: styles.lotusFront, picture: { src: lotusFront, width: 1200, height: 800 }, kind: "blossom", ahead: 2.4 },
  { place: styles.candleRight, picture: CUP, kind: "candle", ahead: 3.1 },
  { place: styles.candleLeft, picture: CUP, kind: "candle", ahead: 1.9 },
];

const Flame = () => (
  <svg viewBox="-20 -60 40 64" className={styles.flame}>
    <path d="M0-56C10-38 14-24 11-12 8 0-8 0-11-12-14-24-7-36 0-56Z" fill="#f3b24a" />
    <path d="M0-34C5-24 7-16 5-9 3-3-3-3-5-9-7-16-4-24 0-34Z" fill="#fff6d0" />
  </svg>
);

interface Ripple {
  id: number;
  x: number;
  y: number;
}

// The two rings of one touch, a moment apart.
const RING_DELAYS = [0, 350];
/** The water starts this far down the section. */
const WATERLINE = 0.42;

// Flowers and candles on dark water. A click sends out rings and pushes them away.
export const Pond = () => {
  const pond = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const still = useReducedMotion();
  const near = useNearScreen(pond);
  useDrift(pond);

  const touch = (event: MouseEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.x;
    const y = event.clientY - box.y;
    if (still || y < box.height * WATERLINE) return;
    setRipples((all) => [...all, { id: nextId.current++, x, y }]);
  };

  return (
    <div ref={pond} className={styles.pond} aria-hidden="true" onClick={touch}>
      <div className={styles.water} style={near ? { backgroundImage: `url(${water})` } : undefined} />
      {FLOATING.map(({ place, picture, kind, ahead }) => (
        <div
          key={place}
          data-floating
          className={`${styles.floating} ${place}`}
          style={{ animationDelay: `${-ahead}s` }}
        >
          {kind !== "leaves" && (
            <>
              <i className={styles.ring} />
              <i className={styles.ring} style={{ animationDelay: "-2.8s" }} />
            </>
          )}
          <img
            {...picture}
            alt=""
            loading="lazy"
            className={`${styles.picture} ${kind === "blossom" ? styles.leaning : ""}`}
          />
          {kind === "candle" && <Flame />}
          {place === styles.lotusFront && <RestingPlace className={styles.moth} />}
        </div>
      ))}
      {ripples.map(({ id, x, y }) =>
        RING_DELAYS.map((delay, i) => (
          <i
            key={`${id} ${delay}`}
            className={`${styles.ring} ${styles.touched}`}
            style={{ left: x, top: y, animationDelay: `${delay}ms` }}
            onAnimationEnd={
              i === RING_DELAYS.length - 1
                ? () => setRipples((all) => all.filter((ripple) => ripple.id !== id))
                : undefined
            }
          />
        )),
      )}
    </div>
  );
};
