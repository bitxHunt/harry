import { useEffect, useRef, useState, type ReactNode } from "react";
import { MothContext } from "./moth-context";
import { MothDrawing } from "./moth-drawing";
import { createMothGuide } from "./moth-guide";
import styles from "./moth.module.css";

// Wrap a page in this, and the moth follows the reader between the <RestingPlace>s inside it.
export const Moth = ({ children }: { children: ReactNode }) => {
  const [guide] = useState(createMothGuide);
  const flyer = useRef<HTMLDivElement>(null);

  useEffect(() => (flyer.current ? guide.start(flyer.current) : undefined), [guide]);

  return (
    <MothContext value={guide}>
      {children}
      <div ref={flyer} className={styles.flyer} aria-hidden="true">
        <MothDrawing className={styles.drawing} />
      </div>
    </MothContext>
  );
};
