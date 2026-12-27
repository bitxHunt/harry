import { memo } from "react";
import { GitHubIcon } from "@/components/shared/github-icon";
import type { Project } from "@/data";
import { Scene } from "./scene";
import styles from "./film-frame.module.css";

interface FilmFrameProps {
  project: Project;
  /** rolled out of sight, so its links cannot be reached */
  away: boolean;
  loading: "lazy" | "eager";
}

// One project on the film: its moving picture with the words under it.
export const FilmFrame = memo(({ project, away, loading }: FilmFrameProps) => (
  <li className={styles.frame} inert={away}>
    <Scene scene={project.scene} loading={loading} />
    <div className={styles.words}>
      <h3 className={styles.title}>{project.title}</h3>
      <p className={styles.subtitle}>{project.subtitle}</p>
      <p className={styles.text}>{project.description}</p>
      <p className={styles.tags}>{project.tags.join(", ")}</p>
      <div className={styles.links}>
        {project.live && (
          <a href={project.live} className={styles.link}>
            Play it
          </a>
        )}
        {project.github && (
          <a
            href={project.github}
            className={`${styles.link} ${styles.icon}`}
            aria-label={`${project.title}, code on GitHub`}
            title="Code on GitHub"
          >
            <GitHubIcon className="size-6 flex-none" />
          </a>
        )}
      </div>
    </div>
  </li>
));
