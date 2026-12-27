import { useEffect, useState, type RefObject } from "react";

// True from the first time the element comes near the screen. For pictures inside an <svg>, which
// cannot use loading="lazy".
export const useNearScreen = (target: RefObject<Element | null>) => {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = target.current;
    if (!element || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, near]);

  return near;
};
