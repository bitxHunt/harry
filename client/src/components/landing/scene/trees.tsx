import { memo, useRef } from "react";
import crownLeft from "@/assets/art/landing/crown-1.webp";
import crownTall from "@/assets/art/landing/crown-2.webp";
import crownRight from "@/assets/art/landing/crown-3.webp";
import palmFarLeft from "@/assets/art/landing/palm-1.webp";
import palmLeft from "@/assets/art/landing/palm-2.webp";
import palmRight from "@/assets/art/landing/palm-3.webp";
import palmFarRight from "@/assets/art/landing/palm-4.webp";
import shore from "@/assets/art/landing/shore.webp";
import trunkLeft from "@/assets/art/landing/trunk-1.webp";
import trunkTall from "@/assets/art/landing/trunk-2.webp";
import trunkRight from "@/assets/art/landing/trunk-3.webp";
import { gustDelay, swayFrames } from "@/lib/gust";
import { HitArea } from "./hit-area";
import { Layer } from "./layer";
import styles from "./trees.module.css";

interface Picture {
  href: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Palm {
  picture: Picture;
  /** seconds, so the trees do not move together */
  offset: number;
}

// The trunk leaves the ground at 0,0; the crown sits at its top.
interface CoconutTree {
  x: number;
  y: number;
  top: [x: number, y: number];
  trunk: Picture;
  crown: Picture;
  offset: number;
}

const PALMS: Palm[] = [
  { picture: { href: palmFarLeft, x: -177.5, y: 413.4, width: 101, height: 133 }, offset: 1 },
  { picture: { href: palmLeft, x: 125.1, y: 454.1, width: 82, height: 92 }, offset: 3 },
  { picture: { href: palmRight, x: 1490.3, y: 363.3, width: 117, height: 183 }, offset: 1 },
  { picture: { href: palmFarRight, x: 1736.2, y: 390.8, width: 110, height: 155.5 }, offset: 3 },
];

const COCONUT_TREES: CoconutTree[] = [
  {
    x: 26,
    y: 532,
    top: [62, -138],
    trunk: { href: trunkLeft, x: -20.1, y: -148, width: 95, height: 158.5 },
    crown: { href: crownLeft, x: -77.5, y: -62.6, width: 159, height: 117.5 },
    offset: 2,
  },
  {
    x: 1412,
    y: 530,
    top: [-112, -196],
    trunk: { href: trunkTall, x: -126.1, y: -206, width: 149.5, height: 216.5 },
    crown: { href: crownTall, x: -110.1, y: -88.1, width: 226, height: 164.5 },
    offset: 0,
  },
  {
    x: 1430,
    y: 530,
    top: [40, -118],
    trunk: { href: trunkRight, x: -18.6, y: -128, width: 71, height: 138.5 },
    crown: { href: crownRight, x: -79.6, y: -64.3, width: 163, height: 120.5 },
    offset: 3.4,
  },
];

// the leafy part of a picture, as an oval: its middle and half its size, in shares of the picture
const leaves = ({ x, y, width, height }: Picture, middle: number, across: number, down: number) => ({
  round: true,
  x: x + width * (0.5 - across),
  y: y + height * (middle - down),
  width: width * across * 2,
  height: height * down * 2,
});

const GUST_MS = 1700;

export const Trees = memo(() => {
  const trees = useRef<SVGGElement>(null);
  const lastGust = useRef(new WeakMap<Element, number>());

  // The clicked tree sways hard, then the wind reaches the others.
  const gust = (hit: Element) => {
    const from = hit.closest("[data-tree]");
    if (!from || !trees.current) return;
    const now = performance.now();
    if (now - (lastGust.current.get(from) ?? -GUST_MS) < GUST_MS) return;
    lastGust.current.set(from, now);

    const start = from.getBoundingClientRect().x;
    const swaying = [...trees.current.querySelectorAll("[data-tree]")].map((tree) => ({
      tree,
      crown: tree.querySelector("[data-crown]"),
      distance: Math.abs(tree.getBoundingClientRect().x - start),
    }));
    for (const { tree, crown, distance } of swaying) {
      const near = tree === from;
      tree.animate(swayFrames(near ? 4.5 : 1.1), { duration: near ? 2100 : 1700, delay: near ? 0 : gustDelay(distance, 0, 600) });
      crown?.animate(swayFrames(near ? 8 : 2), { duration: 1900, delay: near ? 90 : gustDelay(distance, 90, 700) });
    }
  };

  return (
    <Layer depth={-32}>
      <g ref={trees}>
        {PALMS.map(({ picture, offset }) => (
          <g key={picture.x} data-tree className={styles.palm} style={{ animationDelay: `${-offset}s` }}>
            <image {...picture} />
            <HitArea {...leaves(picture, 0.42, 0.42, 0.42)} onHit={(e) => gust(e.currentTarget)} />
          </g>
        ))}
        {COCONUT_TREES.map(({ x, y, top, trunk, crown, offset }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g data-tree className={styles.trunk} style={{ animationDelay: `${-offset}s` }}>
              <image {...trunk} />
              <g transform={`translate(${top.join(" ")})`}>
                <g data-crown className={styles.crown} style={{ animationDelay: `${-offset * 1.3}s` }}>
                  <image {...crown} />
                  <HitArea {...leaves(crown, 0.42, 0.38, 0.36)} onHit={(e) => gust(e.currentTarget)} />
                </g>
              </g>
            </g>
          </g>
        ))}
      </g>
      <image href={shore} x="-610" y="504.1" width="2820" height="106.2" />
    </Layer>
  );
});
