import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { notePose, PITCHES, STAFF_LINES, staffPath, STILL_TIME } from "@/lib/tune";
import styles from "./tune.module.css";

const INK = "#3a1f0f";
/** Slow enough drawing that 40 steps a second look smooth. */
const FRAME_MS = 24;

const HEAD = <ellipse rx="8" ry="6" transform="rotate(-20)" />;
const NOTES = [
  <>
    {HEAD}
    <path d="M5.5-2V-38H8C10-28 20-26 17-12 16-19 12-22 8-23V-2Z" />
  </>,
  <>
    {HEAD}
    <path d="M6-2H8.5V-38H6Z" />
  </>,
  <>
    {HEAD}
    <ellipse cx="28" cy="-4" rx="8" ry="6" transform="rotate(-20 28 -4)" />
    <path d="M6-2V-37L36-42V-6H33.5V-33L8.5-29V-2Z" />
  </>,
];

// Music drifting out of the record player. It plays only while it is on screen.
export const Tune = () => {
  const drawing = useRef<SVGSVGElement>(null);
  const staff = useRef<SVGGElement>(null);
  const notes = useRef<SVGGElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    if (!drawing.current || !staff.current || !notes.current) return;
    const lines = [...staff.current.children];
    const marks = [...notes.current.children];
    let size = { width: 0, height: 0 };
    let time = STILL_TIME;
    let frame = 0;

    const draw = () => {
      if (size.width === 0) return;
      lines.forEach((line, i) => line.setAttribute("d", staffPath(size, STAFF_LINES[i], time)));
      marks.forEach((mark, i) => {
        const { x, y, angle, scale, opacity } = notePose(size, i, time);
        mark.setAttribute(
          "transform",
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`,
        );
        mark.setAttribute("opacity", opacity.toFixed(2));
      });
    };
    const play = (now: number) => {
      frame = requestAnimationFrame(play);
      if (now - time < FRAME_MS) return;
      time = now;
      draw();
    };

    const resized = new ResizeObserver(([entry]) => {
      size = { width: entry.contentRect.width, height: entry.contentRect.height };
      draw();
    });
    resized.observe(drawing.current);
    const seen = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting && !still) frame = requestAnimationFrame(play);
    });
    seen.observe(drawing.current);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      seen.disconnect();
    };
  }, [still]);

  return (
    <svg ref={drawing} className={styles.tune} aria-hidden="true">
      <g ref={staff} fill="none" stroke={INK} strokeWidth="1.7" opacity=".75">
        {STAFF_LINES.map((line) => (
          <path key={line} />
        ))}
      </g>
      <g ref={notes}>
        {PITCHES.map((_, i) => (
          <g key={i} fill={i % 4 === 1 ? "var(--color-red)" : INK}>
            {NOTES[i % NOTES.length]}
          </g>
        ))}
      </g>
    </svg>
  );
};
