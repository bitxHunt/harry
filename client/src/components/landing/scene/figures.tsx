import type { ReactNode } from "react";
import type { Walker } from "@/lib/crowd";
import { Wave } from "./wave";
import styles from "./crowd.module.css";

// People in side view, facing right, feet at 0,0, about seven and a half heads tall.

// half a stride: the other leg and arm are this many seconds ahead
const HALF = 0.62;
const lines = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const Legs = ({ step }: { step: number }) => (
  <g {...lines} strokeWidth="2.5">
    <path className={styles.leg} style={{ animationDelay: `${-step}s` }} d="M.6-15 1.2-7.5.4-1.2 4.2-.6" />
    <path className={styles.leg} style={{ animationDelay: `${-step - HALF}s` }} d="M-.4-15 .2-7.5-.6-1.2 3.2-.6" />
  </g>
);

const Arm = ({ d, step, hidden }: { d: string; step: number; hidden?: boolean }) => (
  <path
    {...lines}
    strokeWidth="2.3"
    className={styles.arm}
    style={{ animationDelay: `${-step}s`, visibility: hidden ? "hidden" : undefined }}
    d={d}
  />
);

interface FigureProps {
  step: number;
  /** the waving arm, which takes the place of the near one */
  wave: ReactNode;
}

const Man = ({ step, wave }: FigureProps) => (
  <>
    <Legs step={step} />
    <Arm step={step} d="M-.6-43.5-3-36.5-1.6-30" />
    <path d="M-3.6-30.5C-5.4-24-5.8-14-5.4-7.5-2-6.4 3-6.4 6-7.8 6-15 5-24 3.6-30.5Z" />
    <path d="M-.6-47.4C-3.6-46.6-5-44-4.9-40.5-4.8-37-4-33-3.8-29.8H3.8C4.2-33.5 5-37.5 4.6-41 4.2-44.6 3-46.8 1.6-47.6L1.7-50H-1.2Z" />
    <path d="M1-57.6C-1.9-57.7-3.6-55.6-3.4-53-3.3-50.6-1.7-48.6.6-48.4 2.4-48.3 3.9-49.4 4.2-51L5.1-52.3 4.4-53.3C4.6-55.8 3.4-57.5 1-57.6Z" />
    <Arm step={step + HALF} hidden={Boolean(wave)} d="M.6-43.5 2.2-36.5 5.4-31" />
    {wave}
  </>
);

const Basket = () => (
  <>
    <path {...lines} strokeWidth="2.3" d="M.6-42.6 5.6-46.5 5.4-56" />
    <path d="M-7.4-62.4C-6.6-58.6-4-56.6 1-56.6 6-56.6 8.4-58.6 9.4-62.4Z" />
    <path d="M-6-62.4C-5.4-66-2.6-66.4-1.4-64.6-.6-67.6 3-67.6 3.8-64.8 5.4-66.6 8-65.4 8-62.4Z" />
  </>
);

const Sunshade = () => (
  <>
    <path {...lines} strokeWidth="2.3" d="M.6-42.6 4.6-38.6 6.6-43.4" />
    <path d="M6.2-36 7.2-70" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M-11-60.6C-8-68.6 0-72.4 7.4-72.6 15-72.2 22-68 24.6-60.2 21.8-62 18.6-62 16.4-60.2 13.6-62.2 9.8-62.2 7-60.4 4-62.4.4-62.4-2.4-60.6-5-62.4-8.4-62.4-11-60.6Z" />
  </>
);

const Woman = ({ step, carries, wave }: FigureProps & Pick<Walker, "carries">) => (
  <>
    <Legs step={step} />
    <path d="M-3.4-31C-5.8-26-5.6-14-4.6-5.4-1.6-4.6 2.4-4.6 5.4-5.8 5-15 5.2-25 3.4-31Z" />
    <path d="M-.4-46.2C-3-45.6-4.2-43.4-4-40.2-3.8-37.4-2.8-34.8-3.6-30.4H3.5C3-33.6 4.6-36.6 4.5-39.6 4.4-43 3-45.6 1.5-46.4L1.5-48.8H-1Z" />
    <path d="M1-56C-1.8-56.2-3.5-54.2-3.2-51.6-3-49.2-1.5-47.4.7-47.3 2.4-47.2 3.8-48.2 4-49.8L4.8-51 4.2-52C4.3-54.4 3.2-55.9 1-56Z" />
    <ellipse cx="-4.2" cy="-51.6" rx="2.7" ry="2.4" />
    {carries === "basket" && <Basket />}
    {carries === "sunshade" && <Sunshade />}
    {!carries && <Arm step={step} hidden={Boolean(wave)} d="M.4-42.6 1.8-36 4.8-31" />}
    {wave}
  </>
);

const Rider = ({ wave }: Pick<FigureProps, "wave">) => (
  <>
    <g {...lines}>
      <circle cx="-13" cy="-9" r="8.6" strokeWidth="1.7" />
      <circle cx="14" cy="-9" r="8.6" strokeWidth="1.7" />
      <path
        d="M-13-9-6.6-22.4 8.6-23M-13-9-1.6-8.6 8.6-23M-1.6-8.6-7.4-25.4M8-26.6 14-9M4.6-27.6 8.4-27.2 10.6-29M-10.4-25.8H-4.6"
        strokeWidth="1.8"
      />
      <path d="M-6.6-28 1.8-23.6-1.2-13.4" strokeWidth="3.4" />
      <path d="M-6.6-28 2.8-20.4.6-6.4 3.6-6" strokeWidth="3.4" />
      <path d="M-.6-43.6 2.8-36 8.6-29.4" strokeWidth="2.4" />
    </g>
    <path d="M-9.6-27C-9.8-33-7.4-41-2.6-45.6-.4-47 2-45.4 1.8-42.6-.2-38-2.6-32-2.8-26.4Z" />
    <path d="M2.4-54.6C-.4-54.8-2-52.8-1.8-50.4-1.7-48-.2-46.2 2-46 3.8-46 5.2-47 5.4-48.6L6.2-49.8 5.6-50.8C5.8-53 4.6-54.5 2.4-54.6Z" />
    {wave}
  </>
);

interface WalkerFigureProps {
  walker: Walker;
  waving: boolean;
  /** seconds to wait before waving */
  delay: number;
  onWaved?: () => void;
}

export const WalkerFigure = ({ walker, waving, delay, onWaved }: WalkerFigureProps) => {
  const { person, step, carries, behind = 0 } = walker;
  const wave = waving && (
    <Wave x={person === "rider" ? -0.6 : 0.5} y={-43.4} thickness={2.4} delay={delay} onDone={onWaved} />
  );
  return (
    <g transform={`translate(${-behind} 0) scale(${person === "child" ? 0.66 : 1})`}>
      {(person === "man" || person === "child") && <Man step={step} wave={wave} />}
      {person === "woman" && <Woman step={step} carries={carries} wave={wave} />}
      {person === "rider" && <Rider wave={wave} />}
    </g>
  );
};
