import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CLICK, driftFrom, PASSING_BY, type Push } from "@/lib/pond";

const DRIFT_MS = 2800;
/** A flower answers again only after this long. */
const REST_MS = 1500;

// Things floating near a click or a passing pointer drift away and come back.
export const useDrift = (pond: RefObject<HTMLElement | null>) => {
  const still = useReducedMotion();

  useEffect(() => {
    const area = pond.current;
    if (still || !area) return;
    const flowers = [...area.querySelectorAll<HTMLElement>("[data-floating]")].map((element) => ({
      element,
      x: 0,
      y: 0,
      ready: 0,
    }));

    // Measured when the pointer arrives or the size changes, never while the pointer moves.
    const locate = () => {
      for (const flower of flowers) {
        const box = flower.element.getBoundingClientRect();
        flower.x = box.x + box.width / 2 + scrollX;
        flower.y = box.y + box.height / 2 + scrollY;
      }
    };
    const push = ({ pageX, pageY, timeStamp }: PointerEvent | MouseEvent, strength: Push) => {
      for (const flower of flowers) {
        if (timeStamp < flower.ready) continue;
        const drift = driftFrom({ x: pageX, y: pageY }, flower, strength);
        if (!drift) continue;
        flower.ready = timeStamp + REST_MS;
        flower.element.animate(
          [
            { translate: "0 0" },
            { translate: `${drift.x}px ${drift.y}px`, offset: 0.3, easing: "ease-in-out" },
            { translate: "0 0" },
          ],
          { duration: DRIFT_MS, easing: "ease-out" },
        );
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") push(event, PASSING_BY);
    };
    const onClick = (event: MouseEvent) => push(event, CLICK);

    const resized = new ResizeObserver(locate);
    resized.observe(area);
    area.addEventListener("pointerenter", locate);
    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("click", onClick);
    return () => {
      resized.disconnect();
      area.removeEventListener("pointerenter", locate);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("click", onClick);
    };
  }, [pond, still]);
};
