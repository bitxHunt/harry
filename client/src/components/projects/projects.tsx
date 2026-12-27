import { Cinema } from "./cinema";
import styles from "./projects.module.css";

// Faint lines of a sea chart behind everything.
const ChartLines = () => (
  <svg viewBox="0 0 1440 1400" preserveAspectRatio="xMidYMid slice" className={styles.chart} aria-hidden="true">
    <g fill="none" stroke="#f3e2b6" strokeWidth="2">
      <circle cx="1220" cy="260" r="210" />
      <circle cx="1220" cy="260" r="300" strokeDasharray="3 12" />
      <circle cx="160" cy="1130" r="250" />
      <circle cx="160" cy="1130" r="340" strokeDasharray="3 12" />
      <path d="M160 1130 1220 260M1220 260 1440 900M160 1130 0 500" />
    </g>
  </svg>
);

export const Projects = () => (
  <section id="projects" className={styles.projects} aria-labelledby="projects-heading">
    <ChartLines />
    <Cinema />
  </section>
);
