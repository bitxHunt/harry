import { Intro } from "./intro";
import { Navigation } from "./navigation";
import styles from "./landing.module.css";

export const Landing = () => (
  <section id="top" className={`bg-paper-sheet ${styles.landing}`}>
    <div className={styles.dusk} />
    <Navigation />
    <Intro />
  </section>
);
