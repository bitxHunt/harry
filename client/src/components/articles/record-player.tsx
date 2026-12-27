import arm from "@/assets/art/articles/arm.webp";
import deck from "@/assets/art/articles/deck.webp";
import record from "@/assets/art/articles/record.webp";
import styles from "./record-player.module.css";

export const RecordPlayer = () => (
  <div className={styles.player} aria-hidden="true">
    <img src={deck} alt="" width={1600} height={1200} loading="lazy" className={styles.picture} />
    <span className={styles.plate}>
      <img src={record} alt="" width={880} height={880} loading="lazy" className={styles.record} />
    </span>
    <img src={arm} alt="" width={1600} height={1200} loading="lazy" className={`${styles.picture} ${styles.arm}`} />
  </div>
);
