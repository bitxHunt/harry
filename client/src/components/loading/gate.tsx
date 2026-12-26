import type { Ref } from "react";
import { FactCard, type Fact } from "./fact-card";
import styles from "./gate.module.css";

interface GateProps {
  fact: Fact;
  /** the moth has left the card */
  lifted: boolean;
  tearing: boolean;
  onSkip: () => void;
  mothBox: Ref<SVGRectElement>;
}

// The loading card, over everything. It is there twice, cut along the diagonal, so that it can
// tear in two; each half has a shadow just behind it.
export const Gate = ({ fact, lifted, tearing, onSkip, mothBox }: GateProps) => (
  <section
    id="gate"
    aria-label="Field notes"
    className={styles.gate}
    data-lifted={lifted || undefined}
    data-tearing={tearing || undefined}
  >
    <div className={`${styles.upper} ${styles.shadow}`} />
    <div className={styles.upper}>
      <FactCard fact={fact} mothBox={mothBox} />
    </div>
    <div className={`${styles.lower} ${styles.shadow}`} aria-hidden="true" />
    <div className={styles.lower} aria-hidden="true">
      <FactCard fact={fact} />
    </div>
    {!lifted && <button type="button" className={styles.skip} onClick={onSkip} title="Click to skip" aria-label="Skip" />}
  </section>
);
