import cloudLong from "@/assets/art/landing/cloud-1.webp";
import cloudThin from "@/assets/art/landing/cloud-2.webp";
import moon from "@/assets/art/landing/moon.webp";
import styles from "./moon.module.css";

export const Moon = () => (
  <div className={styles.moon} data-depth="-8" aria-hidden="true">
    <div className={styles.aura} />
    <img src={moon} alt="" width={500} height={500} className={styles.disc} />
    <img src={cloudLong} alt="" width={430} height={100} className={`${styles.cloud} ${styles.low}`} />
    <img src={cloudThin} alt="" width={300} height={64} className={`${styles.cloud} ${styles.high}`} />
    <img src={cloudThin} alt="" width={240} height={51} className={`${styles.cloud} ${styles.right}`} />
  </div>
);
