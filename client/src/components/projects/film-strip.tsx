import { memo, useRef, type KeyboardEvent, type Ref } from "react";
import type { Project } from "@/data";
import styles from "./film-strip.module.css";

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

interface FilmStripProps {
  projects: Project[];
  /** the project on the screen */
  live: number;
  /** must keep its identity */
  onPick: (index: number) => void;
  /** the frame around the live picture; whoever rolls the film moves it */
  loupe: Ref<HTMLElement>;
}

// A button for every project, as a strip of film. The arrow keys go from one to the next.
export const FilmStrip = memo(({ projects, live, onPick, loupe }: FilmStripProps) => {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const step = (event: KeyboardEvent, from: number) => {
    const to = from + (STEPS[event.key] ?? 0);
    const button = buttons.current[to];
    if (to === from || !button || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    button.focus({ preventScroll: true });
    onPick(to);
  };

  return (
    <div role="group" aria-label="Choose a project" className={styles.strip}>
      {projects.map(({ title, shortTitle, thumbnail }, i) => (
        <button
          key={title}
          ref={(button) => {
            buttons.current[i] = button;
          }}
          type="button"
          aria-current={i === live}
          className={styles.button}
          onClick={() => onPick(i)}
          onKeyDown={(event) => step(event, i)}
        >
          <img src={thumbnail} alt="" width={360} height={201} loading="lazy" className={styles.picture} />
          <span className={styles.name}>{shortTitle ?? title}</span>
        </button>
      ))}
      <i ref={loupe} className={styles.loupe} />
    </div>
  );
});
