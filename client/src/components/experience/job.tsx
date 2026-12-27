import { memo } from "react";
import { LANTERN_VIEW_BOX, LanternPicture } from "@/components/shared/lantern-picture";
import type { Experience } from "@/data";
import { JobPicture } from "./job-picture";
import styles from "./job.module.css";

interface JobProps {
  job: Experience;
  /** which of the lantern papers it gets */
  paper: number;
  lit: boolean;
}

// One job: its picture, the lantern the path runs through, and the words.
export const Job = memo(({ job, paper, lit }: JobProps) => (
  <li className={styles.job} data-lit={lit || undefined}>
    <div className={styles.picture}>
      <JobPicture scene={job.scene} />
    </div>
    <div className={styles.lantern} data-lantern aria-hidden="true">
      <svg viewBox={LANTERN_VIEW_BOX} className={styles.drawing}>
        <path
          d="M-24 0C-25-28-31-58-33-82-33-92-24-96-11-97L3-101C16-98 31-97 33-86 32-60 26-28 24 0Z"
          fill="#d8bd83"
          stroke="#5a3a16"
          strokeWidth="2"
        />
        <path
          d="M-10-2C-11-34-15-66-14-95M9-2C11-36 15-66 14-97"
          fill="none"
          stroke="#5a3a16"
          strokeWidth="1.3"
          opacity=".4"
        />
        <ellipse rx="24" ry="4.6" fill="#8b6a35" stroke="#5a3a16" strokeWidth="1.6" />
        <g className={styles.burning}>
          <LanternPicture paper={paper} />
        </g>
      </svg>
    </div>
    <div className={styles.words}>
      <h3 className={styles.role}>{job.role}</h3>
      <p className={styles.org}>{job.org}</p>
      <p className={styles.muted}>{job.period}</p>
      <ul className={styles.bullets}>
        {job.bullets.map((bullet) => (
          <li key={bullet} className={styles.bullet}>
            {bullet}
          </li>
        ))}
      </ul>
      <p className={`${styles.muted} ${styles.tags}`}>{job.tags.join(", ")}</p>
    </div>
  </li>
));
