import branchPicture from "@/assets/art/education/branch.webp";
import { BlossomBranch } from "@/components/shared/blossom-branch";
import { education } from "@/data";
import type { Blossom } from "@/lib/petals";
import { StudentCard } from "./student-card";
import { useCardSwing } from "./use-card-swing";
import styles from "./education.module.css";

const PICTURE = { src: branchPicture, width: 2000, height: 300 };
const BLOSSOMS: Blossom[] = [
  [0.85, 0.15],
  [0.65, 0.13],
  [0.28, 0.2],
  [0.084, 0.16],
  [0.77, 0.79],
];

export const Education = () => {
  const { area, holder, branch, list, push } = useCardSwing();
  return (
    <div ref={area} id="school" className={styles.school} data-path-end>
      <h3 className={styles.heading}>Education</h3>
      <div ref={holder} className={styles.holder}>
        <BlossomBranch
          ref={branch}
          picture={PICTURE}
          blossoms={BLOSSOMS}
          className={styles.branch}
          mothClass={styles.moth}
          onPush={push}
        />
        <ul ref={list} className={styles.cards}>
          {education.map((entry, i) => (
            <StudentCard key={entry.school} entry={entry} ribbon={i === 0 ? "ink" : "red"} />
          ))}
        </ul>
      </div>
    </div>
  );
};
