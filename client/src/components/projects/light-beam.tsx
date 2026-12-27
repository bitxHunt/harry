import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { beamBetween, type Beam, type Edges } from "@/lib/beam";
import styles from "./light-beam.module.css";

const inside = (element: Element, origin: DOMRect): Edges => {
  const box = element.getBoundingClientRect();
  return {
    left: box.left - origin.left,
    top: box.top - origin.top,
    right: box.right - origin.left,
    bottom: box.bottom - origin.top,
  };
};

interface LightBeamProps {
  lens: RefObject<HTMLElement | null>;
  screen: RefObject<HTMLElement | null>;
}

// The light on its way from the projector to the screen, with dust drifting in it. Drawn again
// only when one of them changes size, never while the page scrolls.
export const LightBeam = ({ lens, screen }: LightBeamProps) => {
  const layer = useRef<HTMLDivElement>(null);
  const [beam, setBeam] = useState<Beam | null>(null);

  useLayoutEffect(() => {
    const from = lens.current;
    const to = screen.current;
    const root = layer.current;
    if (!from || !to || !root) return;
    const draw = () => {
      const origin = root.getBoundingClientRect();
      const below = matchMedia("(max-width: 900px)").matches;
      setBeam(beamBetween(inside(from, origin), inside(to, origin), below));
    };
    draw();
    const observer = new ResizeObserver(draw);
    for (const element of [from, to, root]) observer.observe(element);
    return () => observer.disconnect();
  }, [lens, screen]);

  return (
    <div ref={layer} className={styles.layer} aria-hidden="true">
      {beam && (
        <>
          <svg className={styles.ray}>
            <linearGradient
              id="beam-light"
              gradientUnits="userSpaceOnUse"
              x1={beam.from.x}
              y1={beam.from.y}
              x2={beam.to.x}
              y2={beam.to.y}
            >
              <stop stopColor="#ffe7a8" stopOpacity=".72" />
              <stop offset="1" stopColor="#ffd98a" stopOpacity=".2" />
            </linearGradient>
            <path d={beam.path} fill="url(#beam-light)" />
          </svg>
          {beam.motes.map(({ x, y, size, start }) => (
            <i
              key={start}
              className={styles.mote}
              style={{ left: x - size / 2, top: y - size / 2, width: size, height: size, animationDelay: `${-start}s` }}
            />
          ))}
        </>
      )}
    </div>
  );
};
