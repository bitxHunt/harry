import { useRef, useState } from "react";
import branchPicture from "@/assets/art/shared/branch-experience.webp";
import { BlossomBranch } from "@/components/shared/blossom-branch";
import { TornEdge } from "@/components/shared/torn-edge";
import { experiences } from "@/data";
import type { Blossom } from "@/lib/petals";
import { Education } from "./education";
import { Job } from "./job";
import { LanternPath } from "./lantern-path";
import styles from "./experience.module.css";

const PICTURE = { src: branchPicture, width: 840, height: 420 };
const BLOSSOMS: Blossom[] = [
  [0.59, 0.17],
  [0.3, 0.77],
  [0.7, 0.89],
  [0.91, 0.56],
];

export const Experience = () => {
  const section = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(0);
  return (
    <section ref={section} id="work" className={`bg-paper-sheet ${styles.work}`} aria-labelledby="work-heading">
      <LanternPath section={section} onProgress={setLit} />
      <TornEdge dark="above" />
      <BlossomBranch picture={PICTURE} blossoms={BLOSSOMS} className={styles.branch} />
      <h2 id="work-heading" className={styles.heading}>
        Experience
      </h2>
      <ol className={styles.jobs}>
        {experiences.map((job, i) => (
          <Job key={job.role} job={job} paper={i} lit={i < lit} />
        ))}
      </ol>
      <Education />
      <TornEdge dark="below" />
    </section>
  );
};
