import { useCallback, useEffect, useRef, useState } from "react";
import { useMoth } from "@/components/moth/moth-context";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { FLY_IN_MS, LIFT_MS } from "@/lib/moth-path";
import { putCardAway } from "@/lib/visit";

// The steps of an arrival, in order: the card is read, the moth lifts off it, the card tears, the
// name is written, the torn card is gone, and the moth lands as the rest of the page appears.
const STEPS = ["card", "lifted", "tearing", "writing", "torn", "landed"] as const;
type Step = (typeof STEPS)[number];

const HOLD_MS = 3900;
const NEXT: [Step, number][] = [
  ["tearing", LIFT_MS],
  ["writing", LIFT_MS + 500],
  ["torn", LIFT_MS + 1450],
];

const BARE_MODIFIERS = new Set(["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock"]);

// Every step runs on a clock of its own. Nothing waits for a picture, a font or the flight, so the
// card always opens.
export const useArrival = (hasCard: boolean) => {
  const moth = useMoth();
  const mothBox = useRef<SVGRectElement>(null);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState<Step>(hasCard ? "card" : "landed");

  const leave = useCallback(() => {
    const later = (next: () => void, ms: number) => timers.current.push(window.setTimeout(next, ms));
    const land = () => {
      moth.settle();
      setStep("landed");
    };
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (prefersReducedMotion() || !mothBox.current) return land();

    moth.flyIn(mothBox.current.getBoundingClientRect(), land);
    setStep("lifted");
    for (const [next, ms] of NEXT) later(() => setStep(next), ms);
    later(land, FLY_IN_MS + 400);
  }, [moth]);

  const waiting = step === "card";
  useEffect(() => {
    if (!waiting) return;
    const onKey = (event: KeyboardEvent) => {
      const shortcut = event.ctrlKey || event.altKey || event.metaKey;
      if (!shortcut && !BARE_MODIFIERS.has(event.key)) leave();
    };
    const hold = window.setTimeout(leave, HOLD_MS);
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(hold);
      removeEventListener("keydown", onKey);
    };
  }, [waiting, leave]);

  // Without a card the moth is simply there.
  useEffect(() => {
    if (!hasCard) moth.settle();
  }, [hasCard, moth]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      putCardAway();
    },
    [],
  );

  const landed = step === "landed";
  useEffect(() => {
    if (landed) return;
    const page = document.documentElement;
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = "";
    };
  }, [landed]);

  const reached = (other: Step) => STEPS.indexOf(step) >= STEPS.indexOf(other);
  return { reached, leave, mothBox };
};
