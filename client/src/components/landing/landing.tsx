import { useCallback, useRef, useState, type MouseEvent } from "react";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { useParallax } from "@/hooks/useParallax";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Intro } from "./intro";
import { Moon } from "./moon";
import { Navigation } from "./navigation";
import { Scene } from "./scene/scene";
import { FarSky, NearSky, type ReleasedLantern } from "./sky";
import styles from "./landing.module.css";

export const Landing = () => {
  const section = useRef<HTMLElement>(null);
  const nextId = useRef(0);
  const [released, setReleased] = useState<ReleasedLantern[]>([]);
  const still = useReducedMotion();
  useParallax(section);
  useAsleepOffScreen(section);

  // People, trees and water answer their own clicks; anywhere else, another lantern goes up.
  const releaseLantern = (event: MouseEvent<HTMLElement>) => {
    if (still || (event.target instanceof Element && event.target.closest("a"))) return;
    const id = nextId.current++;
    const lantern = {
      x: (event.clientX / innerWidth) * 100,
      size: 0.5,
      rise: 12,
      start: 0,
      paper: Math.floor(Math.random() * 3),
      strength: 1,
      kind: "released",
    } as const;
    const bottom = event.currentTarget.getBoundingClientRect().bottom - event.clientY;
    setReleased((all) => [...all, { id, lantern, bottom }]);
  };
  const removeLantern = useCallback((id: number) => setReleased((all) => all.filter((l) => l.id !== id)), []);

  return (
    <section ref={section} id="top" className={`bg-paper-sheet ${styles.landing}`} onClick={releaseLantern}>
      <div className={styles.dusk} />
      <Moon />
      <FarSky />
      <Scene />
      <NearSky released={released} onGone={removeLantern} />
      <Navigation />
      <Intro />
    </section>
  );
};
