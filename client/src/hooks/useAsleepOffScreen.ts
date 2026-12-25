import { useEffect, type RefObject } from "react";

// Marks the section data-asleep while it is off screen; its styles pause every animation then.
export const useAsleepOffScreen = (section: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      root.toggleAttribute("data-asleep", !visible);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [section]);
};
