import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { choosePlace, FLY_IN_MS, flyInPoses, MOTH_HEIGHT, nearScreen, planTrip, tripPose, type Perch, type Pose, type Trip } from "@/lib/moth-path";

// There is one moth on the page. Every resting place holds its own drawing of it and shows it only
// while marked data-resting; between places a single flyer above the page is moved instead. Both
// are drawn the same way, so swapping them cannot be seen.

const view = () => ({ width: innerWidth, height: innerHeight });

const middle = (element: Element) => {
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

// The width comes from the styles: offsetWidth is rounded, and the box on screen is a tilted one.
const perchOf = (place: HTMLElement): Perch => {
  const { width, rotate } = getComputedStyle(place);
  return { ...middle(place), width: parseFloat(width), angle: parseFloat(rotate) || 0 };
};

// The flyer is laid out at one width and only ever scaled from there.
const placeAt = ({ x, y, width, angle }: Pose, layoutWidth: number) =>
  `translate(${x - layoutWidth / 2}px, ${y - (layoutWidth * MOTH_HEIGHT) / 2}px) rotate(${angle}deg) scale(${width / layoutWidth})`;

interface Flight {
  to: HTMLElement;
  plan: Trip;
  size: Pick<Perch, "width" | "angle">;
  start: number;
  pose: Pose;
}

export const createMothGuide = () => {
  /** every resting place, and what to call when the moth lands there */
  const places = new Map<HTMLElement, () => void>();
  let home: HTMLElement | null = null;
  let at: HTMLElement | null = null;
  let flyer: HTMLElement | null = null;
  let wings: SVGElement[] = [];
  let flight: Flight | null = null;
  let endFlyIn: (() => void) | null = null;
  let settled = false;
  let frame = 0;
  let due = 0;

  const stopFlying = () => {
    cancelAnimationFrame(frame);
    flight = null;
    endFlyIn?.();
    endFlyIn = null;
    flyer?.removeAttribute("data-flying");
  };

  const rest = (place: HTMLElement) => {
    at?.removeAttribute("data-resting");
    at = place;
    place.setAttribute("data-resting", "");
    stopFlying();
    places.get(place)?.();
  };

  const step = (now: number) => {
    if (!flight || !flyer) return;
    const elapsed = Math.max(0, now - flight.start);
    if (elapsed >= flight.plan.duration) return rest(flight.to);
    // Read before writing, so the browser has nothing to lay out again.
    flight.pose = tripPose(flight.plan, { ...middle(flight.to), ...flight.size }, elapsed);
    flyer.style.transform = placeAt(flight.pose, flight.size.width);
    for (const wing of wings) wing.style.transform = `scaleX(${flight.pose.wing})`;
    frame = requestAnimationFrame(step);
  };

  const flyTo = (to: HTMLElement) => {
    const from = flight?.pose ?? (at && perchOf(at));
    if (!flyer || !from || prefersReducedMotion()) return rest(to);
    const target = perchOf(to);
    const start = nearScreen({ wing: 1, ...from }, view());
    cancelAnimationFrame(frame);
    flight = { to, plan: planTrip(start, target), size: target, start: performance.now(), pose: start };
    flyer.style.width = `${target.width}px`;
    flyer.setAttribute("data-flying", "");
    step(flight.start);
    at?.removeAttribute("data-resting");
    at = null;
  };

  // Moves on when another place suits the reader better. Runs at most once per frame.
  const look = () => {
    due = 0;
    if (!settled) return;
    const visible = [...places.keys()].filter((place) => place.offsetWidth > 0);
    const current = flight?.to ?? at;
    const now = current ? visible.indexOf(current) : -1;
    const best = choosePlace(visible.map((place) => middle(place).y / innerHeight), now);
    if (best !== now) flyTo(visible[best]);
  };
  const lookSoon = () => {
    due ||= requestAnimationFrame(look);
  };

  const settle = () => {
    if (settled) return;
    settled = true;
    if (home) rest(home);
    lookSoon();
  };

  return {
    /** Adds a resting place; the first flight ends at the one marked as home. */
    addPlace(place: HTMLElement, isHome: boolean, onLand: () => void) {
      places.set(place, onLand);
      if (isHome) home = place;
      if (settled && isHome && !at && !flight) rest(place);
      lookSoon();
      return () => {
        places.delete(place);
        place.removeAttribute("data-resting");
        if (home === place) home = null;
        if (at === place) at = null;
        if (flight?.to === place) stopFlying();
      };
    },

    /** Flies from a box on the loading card to the name, then settles there. */
    flyIn(from: DOMRect, onLanded: () => void) {
      const place = home;
      if (!flyer || !place) {
        settle();
        return onLanded();
      }
      const start = { x: from.x + from.width / 2, y: from.y + from.height / 2, width: from.width, angle: 0 };
      const frames = () => {
        const poses = flyInPoses(start, perchOf(place), view());
        return {
          body: poses.map((pose) => ({ transform: placeAt(pose, start.width) })),
          wing: poses.map(({ wing }) => ({ transform: `scaleX(${wing})` })),
        };
      };
      // Worked out ahead and handed to the browser, so it stays smooth while the page wakes up.
      const timing = { duration: FLY_IN_MS, fill: "both" } as const;
      const first = frames();
      flyer.style.width = `${start.width}px`;
      flyer.setAttribute("data-flying", "");
      const animations = [flyer.animate(first.body, timing), ...wings.map((wing) => wing.animate(first.wing, timing))];

      // The name moves when the window changes or its font arrives: aim again.
      const aim = () => {
        const next = frames();
        animations.forEach((animation, i) => {
          if (animation.effect instanceof KeyframeEffect) animation.effect.setKeyframes(i === 0 ? next.body : next.wing);
        });
      };
      const observer = new ResizeObserver(aim);
      if (place.offsetParent) observer.observe(place.offsetParent);
      addEventListener("resize", aim);

      endFlyIn = () => {
        observer.disconnect();
        removeEventListener("resize", aim);
        for (const animation of animations) animation.cancel();
      };
      animations[0].onfinish = () => {
        settle();
        onLanded();
      };
    },

    /** Puts the moth on the name at once, if it is not at rest already. */
    settle,

    /** Follows the reader until the returned function is called. */
    start(element: HTMLElement) {
      flyer = element;
      wings = [...element.querySelectorAll<SVGElement>("[data-wing]")];
      addEventListener("scroll", lookSoon, { passive: true });
      addEventListener("resize", lookSoon);
      lookSoon();
      return () => {
        removeEventListener("scroll", lookSoon);
        removeEventListener("resize", lookSoon);
        cancelAnimationFrame(due);
        due = 0;
        stopFlying();
        flyer = null;
      };
    },
  };
};

export type MothGuide = ReturnType<typeof createMothGuide>;
