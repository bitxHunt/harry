import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { brushPast, cardDrop, hangCards, pressCard, shakeBranch, stepSwing, type Box } from "@/lib/card-swing";

/** Longer than this between two moves, and the pointer was lifted or resting. */
const LONGEST_MOVE_MS = 120;

// Runs one simulation for the branch and the cards on it, and draws it with transforms. The refs
// go on: the area in which the pointer moves the air, the positioned box that holds both branch
// and list, the branch, and the list of cards.
export const useCardSwing = () => {
  const area = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const branch = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [swing] = useState(hangCards);
  const still = useReducedMotion();

  const push = useCallback((strength: number) => shakeBranch(swing, strength), [swing]);

  useEffect(() => {
    const [air, box, bough, cardList] = [area.current, holder.current, branch.current, list.current];
    if (still || !air || !box || !bough || !cardList) return;
    const cards = [...cardList.children].filter((child) => child instanceof HTMLElement);

    // Measured when the size changes or the pointer arrives, never while anything moves.
    let boxes: Box[] = [];
    let toEnd: number[] = [];
    let origin = { x: 0, y: 0 };
    const locate = () => {
      const { left, top } = box.getBoundingClientRect();
      origin = { x: left + scrollX, y: top + scrollY };
    };
    const measure = () => {
      boxes = cards.map((card) => ({
        left: card.offsetLeft,
        top: card.offsetTop,
        width: card.offsetWidth,
        height: card.offsetHeight,
      }));
      const end = bough.offsetLeft + bough.offsetWidth;
      toEnd = boxes.map(({ left, width }) => end - left - width / 2);
      locate();
    };

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      stepSwing(swing, Math.max(0, now - last) / 1000, now / 1000);
      last = now;
      bough.style.rotate = `${swing.branch.angle.toFixed(3)}deg`;
      cards.forEach((card, i) => {
        const { angle, turn } = swing.cards[i];
        const drop = cardDrop(swing.branch.angle, toEnd[i]);
        card.style.transform = `translateY(${drop.toFixed(2)}px) perspective(900px) rotate(${angle.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
      });
      frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    let from = { x: 0, y: 0, time: -Infinity };
    const onMove = (event: PointerEvent) => {
      const elapsed = event.timeStamp - from.time;
      if (elapsed > 0 && elapsed < LONGEST_MOVE_MS) {
        const speedX = (event.clientX - from.x) / elapsed;
        const speedY = (event.clientY - from.y) / elapsed;
        brushPast(swing, boxes, event.pageX - origin.x, event.pageY - origin.y, speedX, speedY);
      }
      from = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    };
    const onPress = (event: PointerEvent) => {
      const i = cards.findIndex((card) => event.target instanceof Node && card.contains(event.target));
      if (i >= 0) pressCard(swing.cards[i], boxes[i], event.pageX - origin.x);
    };

    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(box);
    const seen = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      if (!visible) return stop();
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    });
    seen.observe(air);
    air.addEventListener("pointerenter", locate);
    air.addEventListener("pointermove", onMove, { passive: true });
    air.addEventListener("pointerdown", onPress);

    return () => {
      stop();
      resized.disconnect();
      seen.disconnect();
      air.removeEventListener("pointerenter", locate);
      air.removeEventListener("pointermove", onMove);
      air.removeEventListener("pointerdown", onPress);
      bough.style.rotate = "";
      for (const card of cards) card.style.transform = "";
    };
  }, [swing, still]);

  return { area, holder, branch, list, push };
};
