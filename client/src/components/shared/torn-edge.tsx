import { TORN_HEIGHT, TORN_WIDTH, tornEdges } from "@/lib/torn-edge";
import styles from "./torn-edge.module.css";

// Where a paper section meets the dark page above or below it.
export const TornEdge = ({ dark }: { dark: "above" | "below" }) => (
  <svg
    viewBox={`0 0 ${TORN_WIDTH} ${TORN_HEIGHT}`}
    preserveAspectRatio="none"
    className={`${styles.edge} ${styles[dark]}`}
    aria-hidden="true"
  >
    <path d={tornEdges[dark]} />
  </svg>
);
