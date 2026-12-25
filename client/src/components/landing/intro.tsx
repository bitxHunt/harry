import { profile } from "@/data";
import styles from "./intro.module.css";

export const Intro = () => (
  <div className={styles.intro}>
    <h1 className={styles.name}>
      {profile.nameLines.map((line, i) => (
        <span key={line} className="block w-max">
          {line}
          {i < profile.nameLines.length - 1 && " "}
        </span>
      ))}
    </h1>
    <p className={styles.text}>{profile.intro}</p>
    <p className={styles.text}>
      <b className="font-extrabold">{profile.status}</b>
    </p>
    <div className={styles.actions}>
      <a href="#projects" className={`${styles.button} ${styles.main}`}>
        See my projects
      </a>
      <a href={profile.cv} className={styles.button}>
        Read my CV
      </a>
    </div>
  </div>
);
