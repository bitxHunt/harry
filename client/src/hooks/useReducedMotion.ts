import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** For code outside React; components use the hook. */
export const prefersReducedMotion = () => matchMedia(QUERY).matches;

export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion);
