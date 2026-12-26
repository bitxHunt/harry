import { useEffect, useEffectEvent, useRef } from "react";
import type { PetalFall } from "@/lib/petals";
import styles from "./blossom-branch.module.css";

export interface LoosePetal {
  id: number;
  fall: PetalFall;
}

interface PetalProps {
  fall: PetalFall;
  onGone: () => void;
}

const Petal = ({ fall, onGone }: PetalProps) => {
  const petal = useRef<HTMLSpanElement>(null);
  const gone = useEffectEvent(onGone);

  useEffect(() => {
    const animation = petal.current?.animate(fall.frames, {
      ...fall.timing,
      easing: "cubic-bezier(.4, 0, .8, .7)",
      fill: "both",
    });
    if (!animation) return;
    animation.onfinish = () => gone();
    return () => animation.cancel();
  }, [fall]);

  return <span ref={petal} className={styles.petal} style={{ left: fall.left, top: fall.top }} />;
};

interface PetalsProps {
  petals: LoosePetal[];
  onGone: (id: number) => void;
}

export const Petals = ({ petals, onGone }: PetalsProps) =>
  petals.map(({ id, fall }) => <Petal key={id} fall={fall} onGone={() => onGone(id)} />);
