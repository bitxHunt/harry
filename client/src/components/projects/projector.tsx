import { useImperativeHandle, useRef, type Ref } from "react";
import projectorPicture from "@/assets/art/projects/projector.webp";
import reel from "@/assets/art/projects/reel.webp";
import { PicturePart } from "@/components/shared/picture-part";
import { place, type Box } from "@/lib/picture-units";
import { LOOPS, projectorPose, WIND_RADIUS, type ProjectorPart } from "@/lib/projector";
import styles from "./projector.module.css";

export interface ProjectorHandle {
  /** Winds the film to a point of its progress, 0 to 1. */
  wind: (progress: number) => void;
}

const around = (x: number, y: number, radius: number): Box => ({
  x: x - radius,
  y: y - radius,
  width: radius * 2,
  height: radius * 2,
});

const WHOLE = { x: 0, y: 0, width: 430, height: 580 };
const LENS = { x: 401, y: 217, width: 16, height: 94 };

const REELS = [
  { x: 138, y: 104, turning: "leftReel", winding: "leftWind" },
  { x: 272, y: 92, turning: "rightReel", winding: "rightWind" },
] as const;

// The film between the reels and the projector: a dashed circle turns behind a small window.
const FILM = [
  { loop: LOOPS.left, turning: "leftLoop", window: { x: 60, y: 118, width: 56, height: 92 } },
  { loop: LOOPS.right, turning: "rightLoop", window: { x: 184, y: 112, width: 44, height: 96 } },
] as const;

interface ProjectorProps {
  ref: Ref<ProjectorHandle>;
  /** the glass the beam leaves from */
  lens: Ref<HTMLDivElement>;
}

export const Projector = ({ ref, lens }: ProjectorProps) => {
  const parts = useRef(new Map<ProjectorPart, Element & ElementCSSInlineStyle>());
  const part = (name: ProjectorPart) => (element: (Element & ElementCSSInlineStyle) | null) => {
    if (element) parts.current.set(name, element);
    else parts.current.delete(name);
  };

  useImperativeHandle(ref, () => ({
    wind(progress) {
      const pose = projectorPose(progress);
      for (const [name, element] of parts.current) element.style.transform = pose[name];
    },
  }));

  return (
    <div className={styles.projector} aria-hidden="true">
      <div className={styles.drawing}>
        {FILM.map(({ loop, turning, window }) => {
          const edge = loop.radius + 4;
          return (
            <div key={turning} className="absolute overflow-hidden" style={place(window)}>
              <svg
                ref={part(turning)}
                viewBox={`${-edge} ${-edge} ${edge * 2} ${edge * 2}`}
                className={styles.moving}
                style={place(around(loop.x - window.x, loop.y - window.y, edge))}
              >
                <circle
                  r={loop.radius}
                  pathLength={loop.dashes * 12}
                  transform={`rotate(${loop.start}) scale(1 -1)`}
                  fill="none"
                  stroke="#c98a35"
                  strokeWidth="6"
                  strokeDasharray="8 4"
                />
              </svg>
            </div>
          );
        })}
        <PicturePart src={projectorPicture} {...WHOLE} />
        {REELS.map(({ x, y, turning, winding }) => (
          <div key={turning}>
            <div ref={part(winding)} className={`${styles.moving} ${styles.wind}`} style={place(around(x, y, WIND_RADIUS))} />
            <div ref={part(turning)} className={styles.moving} style={place(around(x, y, 85))}>
              <img src={reel} alt="" width={340} height={340} loading="lazy" className="size-full" />
            </div>
          </div>
        ))}
        <svg ref={part("dial")} viewBox="-22 -22 44 44" className={styles.moving} style={place(around(159, 268, 22))}>
          <path d="M0 0V-18" stroke="#f4e4bb" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <svg ref={part("crank")} viewBox="-42 -42 84 84" className={styles.moving} style={place(around(82, 290, 42))}>
          <path d="M0 0H-32" stroke="#f4e4bb" strokeWidth="6" strokeLinecap="round" />
          <path d="M-32 0V16" stroke="#a5301c" strokeWidth="13" strokeLinecap="round" />
        </svg>
        <div ref={lens} className={styles.lens} style={place(LENS)} />
      </div>
    </div>
  );
};
