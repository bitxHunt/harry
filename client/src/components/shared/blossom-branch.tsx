import { useRef, useState, type MouseEvent, type Ref } from "react";
import { RestingPlace } from "@/components/moth/resting-place";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { swayFrames } from "@/lib/gust";
import { petalsFrom, type Blossom } from "@/lib/petals";
import { Petals, type LoosePetal } from "./petals";
import styles from "./blossom-branch.module.css";

const SHAKE_MS = 900;
const CLICK_PUSH = 8;
const LANDING_PUSH = 3.6;

interface BlossomBranchProps {
  picture: { src: string; width: number; height: number };
  /** where the blossoms are painted; petals fall from there */
  blossoms: readonly Blossom[];
  /** places the branch and sets its width; the parent must be positioned */
  className: string;
  /** for a branch that is painted the other way round; the petals leave from the same places */
  paintingClass?: string;
  /** where the moth sits, if not at the usual spot */
  mothClass?: string;
  ref?: Ref<HTMLDivElement>;
  /** For a branch that something hangs from: it no longer moves by itself. The caller moves it,
      and is told how strong each push is. */
  onPush?: (strength: number) => void;
}

// A flowering branch. The moth rests on it, and a click anywhere on it shakes some petals loose.
export const BlossomBranch = ({
  picture,
  blossoms,
  className,
  paintingClass = "",
  mothClass = "",
  ref,
  onPush,
}: BlossomBranchProps) => {
  const still = useReducedMotion();
  const nextId = useRef(0);
  const lastShake = useRef(-SHAKE_MS);
  const [petals, setPetals] = useState<LoosePetal[]>([]);

  const shake = (event: MouseEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - lastShake.current < SHAKE_MS) return;
    lastShake.current = now;
    if (onPush) onPush(CLICK_PUSH);
    else event.currentTarget.parentElement?.animate(swayFrames(3.2), { duration: 1500 });
    const loose = petalsFrom(blossoms).map((fall) => ({ id: nextId.current++, fall }));
    setPetals((all) => [...all, ...loose]);
  };

  return (
    <div ref={ref} className={`${styles.branch} ${onPush ? "" : styles.dips} ${className}`} aria-hidden="true">
      <img {...picture} alt="" loading="lazy" className={`${styles.picture} ${paintingClass}`} />
      {!still && <span className={styles.hit} onClick={shake} />}
      <RestingPlace className={`${styles.moth} ${mothClass}`} onLand={() => onPush?.(LANDING_PUSH)} />
      <div className={`${styles.petals} ${paintingClass}`}>
        <Petals petals={petals} onGone={(id) => setPetals((all) => all.filter((petal) => petal.id !== id))} />
      </div>
    </div>
  );
};
