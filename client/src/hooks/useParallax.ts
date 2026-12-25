import { useEffect, type RefObject } from "react";
import { glide } from "@/lib/parallax";
import { useReducedMotion } from "./useReducedMotion";

// Shifts everything marked data-depth inside the section as the pointer crosses it. The depth is
// the furthest shift: in px, or with data-depth-unit="%" in percent of the element's own width.
export const useParallax = (section: RefObject<HTMLElement | null>) => {
  const still = useReducedMotion();

  useEffect(() => {
    const root = section.current;
    if (!root || still) return;

    const layers = [...root.querySelectorAll<HTMLElement | SVGElement>("[data-depth]")].map((element) => ({
      element,
      depth: Number(element.dataset.depth),
      unit: element.dataset.depthUnit ?? "px",
    }));
    let width = innerWidth;
    let at = 0;
    let to = 0;
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      at = glide(at, to, Math.max(0, now - last));
      last = now;
      for (const { element, depth, unit } of layers) {
        element.style.transform = `translateX(${(at * depth).toFixed(3)}${unit})`;
      }
      frame = at === to ? 0 : requestAnimationFrame(step);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      to = (e.clientX / width - 0.5) * 2;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const onResize = () => {
      width = innerWidth;
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      root.removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
      for (const { element } of layers) element.style.transform = "";
    };
  }, [section, still]);
};
