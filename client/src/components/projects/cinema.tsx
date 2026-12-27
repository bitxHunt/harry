import { useRef, useState } from "react";
import branchPicture from "@/assets/art/shared/branch-projects.webp";
import { BlossomBranch } from "@/components/shared/blossom-branch";
import { projects } from "@/data";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { useNearScreen } from "@/hooks/useNearScreen";
import type { StyleWithVars } from "@/lib/css-vars";
import { filmPosition } from "@/lib/film";
import type { Blossom } from "@/lib/petals";
import { FilmFrame } from "./film-frame";
import { FilmStrip } from "./film-strip";
import { LightBeam } from "./light-beam";
import { Projector, type ProjectorHandle } from "./projector";
import { useFilm, useRolls } from "./use-film";
import styles from "./cinema.module.css";

const PICTURE = { src: branchPicture, width: 840, height: 420 };
const BLOSSOMS: Blossom[] = [
  [0.62, 0.18],
  [0.38, 0.79],
  [0.77, 0.87],
  [0.91, 0.56],
];
const FRAMES = projects.length;
const TRACK: StyleWithVars = { "--frames": FRAMES };

// The projector throws the projects onto a screen that stays put while the page scrolls the film.
export const Cinema = () => {
  const probe = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const projector = useRef<ProjectorHandle>(null);
  const lens = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLOListElement>(null);
  const leak = useRef<HTMLElement>(null);
  const loupe = useRef<HTMLElement>(null);
  const [live, setLive] = useState(0);
  const rolls = useRolls(probe);
  const near = useNearScreen(track);
  useAsleepOffScreen(track);

  const rollTo = useFilm({
    track,
    stage,
    rolls,
    frames: FRAMES,
    onWind: (progress) => {
      const position = filmPosition(progress, FRAMES);
      const along = `${(position.at * 100).toFixed(3)}%`;
      if (film.current) film.current.style.transform = `translateY(-${along})`;
      if (loupe.current) loupe.current.style.transform = `translateX(${along})`;
      if (leak.current) leak.current.style.opacity = position.leak.toFixed(2);
      projector.current?.wind(progress);
      setLive(Math.round(position.at));
    },
  });

  return (
    <>
      <div ref={probe} className={styles.probe} />
      <div
        ref={track}
        className={styles.track}
        style={TRACK}
        data-rolling={rolls || undefined}
        data-fills-phones
      >
        <div ref={stage} className={styles.stage}>
          {rolls && <LightBeam lens={lens} screen={screen} />}
          <BlossomBranch
            picture={PICTURE}
            blossoms={BLOSSOMS}
            className={styles.branch}
            paintingClass={styles.painting}
            mothClass={styles.moth}
          />
          <h2 id="projects-heading" className={styles.heading}>
            Projects
          </h2>
          <Projector ref={projector} lens={lens} />
          <div className={styles.show}>
            <div ref={screen} className={styles.screen}>
              {rolls && <i ref={leak} className={styles.leak} />}
              <ol ref={film} className={styles.film}>
                {projects.map((project, i) => (
                  <FilmFrame
                    key={project.title}
                    project={project}
                    away={rolls && i !== live}
                    loading={near ? "eager" : "lazy"}
                  />
                ))}
              </ol>
            </div>
            {rolls && <FilmStrip projects={projects} live={live} onPick={rollTo} loupe={loupe} />}
          </div>
        </div>
      </div>
    </>
  );
};
