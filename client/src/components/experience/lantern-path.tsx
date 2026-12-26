import { useEffect, useRef, useState, type RefObject } from "react";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { lanternPath, pointAtHeight, toSvgPath, type Curve } from "@/lib/lantern-path";
import styles from "./lantern-path.module.css";

interface Chart {
  width: number;
  height: number;
  curves: Curve[];
  /** how far down the section each lantern hangs */
  lanterns: number[];
}

/** The flame stays this far down the screen while the page scrolls. */
const READING_HEIGHT = 0.6;

const drawChart = (section: HTMLElement): Chart | null => {
  const heading = section.querySelector("h2");
  const end = section.querySelector("[data-path-end]");
  if (!heading || !end) return null;
  const origin = section.getBoundingClientRect();
  const { width, height } = origin;
  const lanterns = [...section.querySelectorAll("[data-lantern]")].map((lantern) => {
    const box = lantern.getBoundingClientRect();
    return { x: box.x - origin.x + box.width / 2, y: box.y - origin.y + box.height / 2 };
  });
  const endY = end.getBoundingClientRect().y - origin.y + 36;
  const narrow = matchMedia("(max-width: 820px)").matches;
  const curves = narrow
    ? lanternPath({
        start: { x: lanterns[0].x, y: heading.getBoundingClientRect().bottom - origin.y + 12 },
        stops: [...lanterns, { x: lanterns[0].x, y: endY }],
        swing: 12,
      })
    : lanternPath({
        start: { x: width * 0.545, y: width * 0.03 + 16 },
        stops: [...lanterns, { x: width / 2, y: endY }],
        swing: Math.min(120, width * 0.09),
        headingX: width * 0.575,
      });
  return { width, height, curves, lanterns: lanterns.map(({ y }) => y) };
};

interface LanternPathProps {
  /** holds the h2, everything marked data-lantern and the one data-path-end */
  section: RefObject<HTMLElement | null>;
  /** how many lanterns the flame has passed; must keep its identity */
  onProgress: (lit: number) => void;
}

// The path between the lanterns. A flame runs down it, level with the reader, and leaves it red.
// Only transforms change while scrolling: the red path is a full drawing inside a window that
// slides down, and it slides up by the same amount so that it seems to stand still.
export const LanternPath = ({ section, onProgress }: LanternPathProps) => {
  const [chart, setChart] = useState<Chart | null>(null);
  const light = useRef<HTMLDivElement>(null);
  const burnt = useRef<HTMLDivElement>(null);
  const burntPath = useRef<SVGSVGElement>(null);
  const flame = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  useAsleepOffScreen(flame);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const observer = new ResizeObserver(() => setChart(drawChart(root)));
    observer.observe(root);
    return () => observer.disconnect();
  }, [section]);

  useEffect(() => {
    const root = section.current;
    if (!root || !chart) return;
    let due = 0;

    const follow = () => {
      due = 0;
      const { top } = root.getBoundingClientRect();
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const reader = still || atBottom ? Infinity : innerHeight * READING_HEIGHT - top;
      const { x, y } = pointAtHeight(chart.curves, reader);
      const cut = Math.round(chart.height - y);
      const at = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (light.current) light.current.style.transform = at;
      if (flame.current) flame.current.style.transform = at;
      if (burnt.current) burnt.current.style.transform = `translateY(${-cut}px)`;
      if (burntPath.current) burntPath.current.style.transform = `translateY(${cut}px)`;
      onProgress(chart.lanterns.filter((lantern) => lantern < reader + 4).length);
    };
    const followSoon = () => {
      due ||= requestAnimationFrame(follow);
    };

    follow();
    addEventListener("scroll", followSoon, { passive: true });
    addEventListener("resize", followSoon);
    return () => {
      removeEventListener("scroll", followSoon);
      removeEventListener("resize", followSoon);
      cancelAnimationFrame(due);
    };
  }, [section, chart, still, onProgress]);

  const path = chart ? toSvgPath(chart.curves) : "";
  const end = chart?.curves[chart.curves.length - 1].to;

  return (
    <div className={styles.layer} aria-hidden="true">
      <div ref={light} className={styles.light} />
      <svg className={styles.lines}>
        <path d={path} className={styles.ahead} />
        {end && <path d={`M${end.x - 11} ${end.y - 11}l22 22m0-22l-22 22`} className={styles.end} />}
      </svg>
      <div ref={burnt} className={styles.burnt}>
        <svg ref={burntPath} className={styles.lines}>
          <path d={path} className={styles.behind} />
        </svg>
      </div>
      <div ref={flame} className={styles.flame}>
        <svg viewBox="-46 -46 92 92">
          <path className={styles.flicker} d="M0-21C14-6 11 11 0 11-11 11-14-6 0-21Z" fill="#e8791f" />
          <path className={styles.flicker} d="M0-9C7 0 6 8 0 8-6 8-7 0 0-9Z" fill="#fff3c4" />
        </svg>
      </div>
    </div>
  );
};
