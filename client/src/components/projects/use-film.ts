import { useCallback, useEffectEvent, useLayoutEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { filmFits, progressOfFrame, windTowards } from "@/lib/film";

/** Whether scrolling rolls the film. Otherwise the projects simply stand below each other. The
    probe is as high as the screen with every browser bar showing, so that the page does not change
    under the reader when a phone hides its address bar. */
export const useRolls = (probe: RefObject<HTMLElement | null>) => {
  const still = useReducedMotion();
  const [fits, setFits] = useState(false);

  useLayoutEffect(() => {
    const element = probe.current;
    if (!element) return;
    const measure = () => setFits(filmFits(innerWidth, element.offsetHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [probe]);

  return fits && !still;
};

interface FilmOptions {
  /** the long stretch of page that is scrolled through */
  track: RefObject<HTMLElement | null>;
  /** what stays on the screen meanwhile */
  stage: RefObject<HTMLElement | null>;
  rolls: boolean;
  frames: number;
  /** draws the film at a progress from 0 to 1 */
  onWind: (progress: number) => void;
}

/** Winds the film as the page scrolls. Returns a function that scrolls to one of the frames. */
export const useFilm = ({ track, stage, rolls, frames, onWind }: FilmOptions) => {
  const draw = useEffectEvent(onWind);

  const measure = useCallback(() => {
    if (!track.current || !stage.current) return null;
    const { top, height } = track.current.getBoundingClientRect();
    return { top, travel: height - stage.current.offsetHeight };
  }, [track, stage]);

  useLayoutEffect(() => {
    if (!rolls) return;
    let progress = -1;
    let frame = 0;
    let last = 0;

    const aim = () => {
      const place = measure();
      return place ? Math.max(0, Math.min(1, -place.top / place.travel)) : 0;
    };
    const step = (now: number) => {
      const target = aim();
      frame = 0;
      if (target === progress) return;
      progress = windTowards(progress, target, last ? now - last : undefined);
      draw(progress);
      last = now;
      if (progress !== target) frame = requestAnimationFrame(step);
    };
    const windSoon = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };

    progress = aim();
    draw(progress);
    addEventListener("scroll", windSoon, { passive: true });
    addEventListener("resize", windSoon);
    return () => {
      removeEventListener("scroll", windSoon);
      removeEventListener("resize", windSoon);
      cancelAnimationFrame(frame);
    };
  }, [rolls, measure]);

  return useCallback(
    (index: number) => {
      const place = measure();
      if (!place) return;
      scrollTo({ top: scrollY + place.top + place.travel * progressOfFrame(index, frames), behavior: "smooth" });
    },
    [measure, frames],
  );
};
