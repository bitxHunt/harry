import { useRef, type CSSProperties } from "react";
import boardNote from "@/assets/art/experience/board-note.webp";
import board from "@/assets/art/experience/board.webp";
import circleDrawing from "@/assets/art/experience/circle-drawing.webp";
import classroom from "@/assets/art/experience/classroom.webp";
import container from "@/assets/art/experience/container.webp";
import craneHook from "@/assets/art/experience/crane-hook.webp";
import craneTrolley from "@/assets/art/experience/crane-trolley.webp";
import port from "@/assets/art/experience/port.webp";
import type { Experience } from "@/data";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { useNearScreen } from "@/hooks/useNearScreen";
import styles from "./job-picture.module.css";

/** A place in the picture, which is 640 by 400 units. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const units = (value: number) => `calc(${value} * var(--unit))`;
const place = ({ x, y, width, height }: Box): CSSProperties => ({
  left: units(x),
  top: units(y),
  width: units(width),
  height: units(height),
});

interface PartProps extends Box {
  src: string;
  className?: string;
}

// The files are drawn at twice their size in the picture.
const Part = ({ src, className = "", ...box }: PartProps) => (
  <img
    src={src}
    alt=""
    width={box.width * 2}
    height={box.height * 2}
    loading="lazy"
    className={`${styles.part} ${className}`}
    style={place(box)}
  />
);

const WHOLE = { x: 0, y: 0, width: 640, height: 400 };

const CIRCLES = 12;
const CHALK = { x: 238, y: 100, width: 120, height: 120 };

// Circle number i is drawn during its own share of the loop, then stays until the loop ends.
const chalkTurn = (i: number) => {
  const begin = 3 + i * 4.6;
  return `linear(0 0%, 0 ${begin.toFixed(1)}%, 1 ${(begin + 5.2).toFixed(1)}%, 1 100%)`;
};

// What the code on the blackboard draws: twelve circles, each a twelfth of a turn on.
const ChalkCircles = () => {
  const drawing = useRef<SVGSVGElement>(null);
  const near = useNearScreen(drawing);
  return (
    <svg
      ref={drawing}
      viewBox={`${CHALK.x} ${CHALK.y} ${CHALK.width} ${CHALK.height}`}
      className={`${styles.part} ${styles.chalk}`}
      style={place(CHALK)}
    >
      <mask id="chalk-drawn" maskUnits="userSpaceOnUse" {...CHALK}>
        {Array.from({ length: CIRCLES }, (_, i) => (
          <circle
            key={i}
            r="28"
            pathLength="1"
            transform={`translate(298 160) rotate(${i * 30}) translate(27 0)`}
            className={styles.stroke}
            style={{ animationTimingFunction: chalkTurn(i) }}
          />
        ))}
      </mask>
      {near && <image href={circleDrawing} {...CHALK} mask="url(#chalk-drawn)" />}
    </svg>
  );
};

const ClassroomScene = () => (
  <>
    <Part src={classroom} {...WHOLE} />
    <ChalkCircles />
  </>
);

// A note moves on to the next column once the lantern is lit.
const BoardScene = () => (
  <>
    <Part src={board} {...WHOLE} />
    <Part src={boardNote} x={260} y={178} width={120} height={80} className={styles.note} />
  </>
);

// The rope and hook are cut off where they meet the crane; the trolley runs over them.
const ROPE_WINDOW = { x: 150, y: 90, width: 320, height: 310 };

const PortScene = () => (
  <>
    <Part src={port} {...WHOLE} />
    <Part src={container} x={158} y={291} width={100} height={56} className={styles.container} />
    <div className={styles.window} style={place(ROPE_WINDOW)}>
      <div className={styles.trolley}>
        <Part
          src={craneHook}
          x={153 - ROPE_WINDOW.x}
          y={2 - ROPE_WINDOW.y}
          width={110}
          height={300}
          className={styles.hook}
        />
      </div>
    </div>
    <Part src={craneTrolley} x={178} y={76} width={60} height={30} className={styles.trolley} />
  </>
);

const SCENES = { classroom: ClassroomScene, board: BoardScene, port: PortScene };

export const JobPicture = ({ scene }: Pick<Experience, "scene">) => {
  const picture = useRef<HTMLDivElement>(null);
  useAsleepOffScreen(picture);
  const Scene = SCENES[scene];
  return (
    <div ref={picture} className={styles.picture} aria-hidden="true">
      <Scene />
    </div>
  );
};
