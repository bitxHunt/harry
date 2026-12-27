import string from "@/assets/art/education/string.webp";
import tagInk from "@/assets/art/education/tag-ink.webp";
import tagRed from "@/assets/art/education/tag-red.webp";
import type { Education } from "@/data";
import styles from "./student-card.module.css";

const TAGS = { ink: tagInk, red: tagRed };

interface StudentCardProps {
  entry: Education;
  /** colour of the line under the title */
  ribbon: keyof typeof TAGS;
}

export const StudentCard = ({ entry: { school, detail, period, logo }, ribbon }: StudentCardProps) => (
  <li className={styles.hanging}>
    <img src={string} alt="" width={26} height={100} loading="lazy" className={styles.string} />
    <div className={styles.card}>
      <img src={TAGS[ribbon]} alt="" width={860} height={542} loading="lazy" className={styles.wood} />
      <p className={styles.title}>Student card</p>
      <div className={styles.body}>
        <div className={styles.logo}>
          <img {...logo} loading="lazy" />
        </div>
        <div>
          <h4 className={styles.school}>{school}</h4>
          <p className={styles.detail}>{detail}</p>
          <p className={`${styles.detail} ${styles.period}`}>{period}</p>
        </div>
      </div>
    </div>
  </li>
);
