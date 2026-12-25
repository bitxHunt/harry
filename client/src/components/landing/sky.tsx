import { memo } from "react";
import { lanternField, type Lantern as LanternData } from "@/lib/lanterns";
import { Lantern } from "./lantern";
import styles from "./sky.module.css";

export interface ReleasedLantern {
  id: number;
  lantern: LanternData;
  bottom: number;
}

const FAR = [
  ...lanternField({ count: 46, offset: 0.13, size: [0.11, 0.2], rise: [52, 66], strength: 0.85, kind: "tiny" }),
  ...lanternField({ count: 20, offset: 0.41, size: [0.24, 0.34], rise: [38, 48], strength: 0.95, kind: "far" }),
];

const NEAR: LanternData[] = [
  { x: 56, size: 0.46, rise: 30, start: 12, paper: 2, strength: 1, kind: "near" },
  { x: 67, size: 0.54, rise: 27, start: 20, paper: 0, strength: 1, kind: "near" },
  { x: 78, size: 0.44, rise: 31, start: 4, paper: 1, strength: 1, kind: "near" },
  { x: 88, size: 0.56, rise: 26, start: 9.5, paper: 0, strength: 1, kind: "near" },
  { x: 73, size: 0.4, rise: 32, start: 24, paper: 2, strength: 1, kind: "near" },
];

export const FarSky = memo(() => (
  <div className={styles.sky} data-depth="-12" aria-hidden="true">
    {FAR.map((lantern) => (
      <Lantern key={`${lantern.x}-${lantern.start}`} lantern={lantern} />
    ))}
  </div>
));

interface NearSkyProps {
  released: ReleasedLantern[];
  onGone: (id: number) => void;
}

export const NearSky = memo(({ released, onGone }: NearSkyProps) => (
  <div className={styles.sky} data-depth="-34" aria-hidden="true">
    {NEAR.map((lantern) => (
      <Lantern key={lantern.x} lantern={lantern} />
    ))}
    {released.map(({ id, lantern, bottom }) => (
      <Lantern key={`released-${id}`} lantern={lantern} bottom={bottom} onGone={() => onGone(id)} />
    ))}
  </div>
));
