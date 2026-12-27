import { useEffect } from "react";

/** Names the browser tab after the page, until it is left. */
export const usePageTitle = (title: string) => {
  useEffect(() => {
    const before = document.title;
    document.title = `${title} | ${before}`;
    return () => {
      document.title = before;
    };
  }, [title]);
};
