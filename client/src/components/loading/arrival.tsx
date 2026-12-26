import { useState, type ReactNode } from "react";
import facts from "@/data/fun-facts.json";
import { waitingFact } from "@/lib/visit";
import { Gate } from "./gate";
import { useArrival } from "./use-arrival";

// Greets a new visit with the loading card, then uncovers the page under it. Sections style their
// own entrance with two marks: data-unwritten until the name is written, data-hushed until the
// moth has landed. Neither is ever set when there is no card.
export const Arrival = ({ children }: { children: ReactNode }) => {
  const [fact] = useState(waitingFact);
  const { reached, leave, mothBox } = useArrival(fact !== null);

  return (
    <>
      <div
        inert={!reached("lifted")}
        data-unwritten={!reached("writing") || undefined}
        data-hushed={!reached("landed") || undefined}
      >
        {children}
      </div>
      {fact !== null && !reached("torn") && (
        <Gate
          fact={facts[fact % facts.length]}
          lifted={reached("lifted")}
          tearing={reached("tearing")}
          onSkip={leave}
          mothBox={mothBox}
        />
      )}
    </>
  );
};
