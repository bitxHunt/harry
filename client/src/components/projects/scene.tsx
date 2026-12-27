import { useRef } from "react";
import csdrillsCar from "@/assets/art/projects/csdrills-car.webp";
import csdrillsGhost from "@/assets/art/projects/csdrills-ghost.webp";
import csdrills from "@/assets/art/projects/csdrills.webp";
import festivalPin from "@/assets/art/projects/festival-pin.webp";
import festival from "@/assets/art/projects/festival.webp";
import pickmeRobot from "@/assets/art/projects/pickme-robot.webp";
import pickme from "@/assets/art/projects/pickme.webp";
import { PicturePart as Part } from "@/components/shared/picture-part";
import type { Project } from "@/data";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { place, units } from "@/lib/picture-units";
import styles from "./scene.module.css";

interface SceneProps {
  loading: "lazy" | "eager";
}

// The pictures are 640 by 360 units.
const WHOLE = { x: 0, y: 0, width: 640, height: 360 };

/* ---- the race: lines on the road rush towards the reader */
const ROAD_LINE = { x: 310, y: 223, width: 20, height: 46 };
const ROAD_LINES = 8;

const RaceScene = ({ loading }: SceneProps) => (
  <>
    <Part src={csdrills} loading={loading} {...WHOLE} />
    {Array.from({ length: ROAD_LINES }, (_, i) => (
      <i key={i} className={styles.roadLine} style={{ ...place(ROAD_LINE), animationDelay: `${i * -0.3}s` }} />
    ))}
    <Part src={csdrillsGhost} loading={loading} x={112} y={176} width={190} height={127} className={styles.ghost} />
    <Part src={csdrillsCar} loading={loading} x={232} y={196} width={240} height={160} className={styles.car} />
  </>
);

/* ---- the shelf: the robot looks along it, picks, and ranks */
const RANKS = [
  { x: 150, rank: 3, colour: "#6b4a2a" },
  { x: 320, rank: 1, colour: "#a5301c" },
  { x: 490, rank: 2, colour: "#6b4a2a" },
];

const ShelfScene = ({ loading }: SceneProps) => (
  <>
    <Part src={pickme} loading={loading} {...WHOLE} />
    <Part src={pickmeRobot} loading={loading} x={220} y={2} width={200} height={300} className={styles.robot} />
    <svg viewBox="0 0 640 360" className={styles.ranks}>
      {RANKS.map(({ x, rank, colour }) => (
        <g key={rank} transform={`translate(${x} 306)`}>
          <circle r="17" fill={colour} />
          <text y="8" textAnchor="middle" fontSize="25" fill="#fbf0d2">
            {rank}
          </text>
        </g>
      ))}
    </svg>
  </>
);

/* ---- the map: a red line walks from pin to pin */
const PINS = [
  { x: 208, y: 300, scale: 0.8 },
  { x: 366, y: 221, scale: 0.92 },
  { x: 494, y: 284, scale: 0.8 },
];
const LEGS = [
  { from: PINS[0], to: PINS[1], walk: styles.firstLeg },
  { from: PINS[1], to: PINS[2], walk: styles.secondLeg },
];
const LINE = 7;

const MapScene = ({ loading }: SceneProps) => (
  <>
    <Part src={festival} loading={loading} {...WHOLE} />
    <svg viewBox="0 0 640 360" className="absolute inset-0 size-full">
      <path
        d={`M${PINS.map(({ x, y }) => `${x} ${y}`).join("L")}`}
        fill="none"
        stroke="#1f140d"
        strokeWidth="3.5"
        strokeDasharray="1 10"
        strokeLinecap="round"
      />
    </svg>
    {LEGS.map(({ from, to, walk }) => {
      const across = to.x - from.x;
      const down = to.y - from.y;
      const leg = { x: from.x - LINE / 2, y: from.y - LINE / 2, width: Math.hypot(across, down) + LINE, height: LINE };
      return (
        <div key={from.x} className={styles.leg} style={{ ...place(leg), rotate: `${Math.atan2(down, across)}rad` }}>
          <i className={walk} />
        </div>
      );
    })}
    {PINS.map(({ x, y, scale }, i) => {
      const box = (width: number, height: number, above: number) => ({
        x: x - (width / 2) * scale,
        y: y - above * scale,
        width: width * scale,
        height: height * scale,
      });
      const animationDelay = `${i * -0.8}s`;
      return (
        <div key={x}>
          <i
            className={styles.ping}
            style={{ ...place(box(59, 29, 14.5)), borderWidth: units(3 * scale), animationDelay }}
          />
          <div className={styles.pin} style={{ ...place(box(72, 96, 90)), animationDelay }}>
            <img src={festivalPin} alt="" width={180} height={240} loading={loading} className="size-full" />
          </div>
        </div>
      );
    })}
  </>
);

const SCENES = { race: RaceScene, shelf: ShelfScene, map: MapScene };

export const Scene = ({ scene, loading }: Pick<Project, "scene"> & SceneProps) => {
  const view = useRef<HTMLDivElement>(null);
  useAsleepOffScreen(view);
  const Picture = SCENES[scene];
  return (
    <div ref={view} className={styles.view} aria-hidden="true">
      <div className={styles.picture}>
        <Picture loading={loading} />
      </div>
    </div>
  );
};
