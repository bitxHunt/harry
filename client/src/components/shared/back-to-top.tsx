import { useSyncExternalStore } from "react";
import lantern from "@/assets/art/shared/back-to-top.webp";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./back-to-top.module.css";

const subscribe = (onChange: () => void) => {
  addEventListener("scroll", onChange, { passive: true });
  addEventListener("resize", onChange);
  return () => {
    removeEventListener("scroll", onChange);
    removeEventListener("resize", onChange);
  };
};
const isFarDown = () => scrollY >= innerHeight * 0.8;

// On phones the button would lie on top of whatever is marked data-fills-phones, so it steps aside.
const isInTheWay = () => {
  if (innerWidth > 900) return false;
  const box = document.querySelector("[data-fills-phones]")?.getBoundingClientRect();
  return box !== undefined && box.top < innerHeight * 0.35 && box.bottom > innerHeight * 0.75;
};
const isUseful = () => isFarDown() && !isInTheWay();

export const BackToTop = () => {
  const shown = useSyncExternalStore(subscribe, isUseful);
  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      className={`${styles.button} ${shown ? "" : styles.away}`}
      onClick={() => scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}
    >
      <img src={lantern} alt="" width={54} height={76} loading="lazy" className={styles.lantern} />
      <svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
        <path
          d="M12 21C11 15 13 10 12 4M4 12C7 10 10 7 12 3 14 7 17 9 20 11"
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
};
