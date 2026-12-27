import type { ReactNode } from "react";
import { DraftingLines } from "./drafting-lines";
import styles from "./paper-page.module.css";

// A page of its own away from the home page. The sheet stays put while the text scrolls over it.
export const PaperPage = ({ children }: { children: ReactNode }) => (
  <>
    <div className="bg-paper-sheet fixed inset-0" aria-hidden="true">
      <DraftingLines />
    </div>
    <div className={styles.page}>{children}</div>
  </>
);
