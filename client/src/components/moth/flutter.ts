import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const FLUTTER = "flutter";

// A startled little hop with quick wings. Clicks during a hop change nothing.
export const flutter = (moth: SVGSVGElement) => {
  if (prefersReducedMotion() || moth.getAnimations().some((animation) => animation.id === FLUTTER)) return;
  for (const wing of moth.querySelectorAll("[data-wing]")) {
    wing.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(.35)" }], {
      duration: 95,
      iterations: 10,
      direction: "alternate",
      easing: "ease-in-out",
    });
  }
  moth.animate(
    [
      { translate: "0 0", rotate: "0deg" },
      { translate: "3px -13px", rotate: "7deg", offset: 0.35 },
      { translate: "-2px -8px", rotate: "-5deg", offset: 0.65 },
      { translate: "0 0", rotate: "0deg" },
    ],
    { id: FLUTTER, duration: 980, easing: "ease-in-out" },
  );
};
