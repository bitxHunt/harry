import { memo, useState } from "react";
import bridge from "@/assets/art/landing/bridge.webp";
import { CROWD, groupBox, type Group } from "@/lib/crowd";
import { WalkerFigure } from "./figures";
import { HitArea } from "./hit-area";
import { Layer } from "./layer";
import styles from "./crowd.module.css";

const TEAK = "#3d2814";
const DEPTH = -16;
const SCALE = 1.02;
// seconds between one wave and the next in the same group
const NEXT = 0.16;

const Crossing = ({ group: { at, seconds, direction, walkers } }: { group: Group }) => {
  const [waving, setWaving] = useState(false);
  const onFoot = walkers[0].person !== "rider";
  const className = [styles.crossing, direction < 0 && styles.back, waving && onFoot && styles.stopped]
    .filter(Boolean)
    .join(" ");
  return (
    <g className={className} style={{ animationDuration: `${seconds}s`, animationDelay: `${-seconds * at}s` }}>
      <g transform={`translate(0 427) scale(${SCALE * direction} ${SCALE})`}>
        {walkers.map((walker, i) => (
          <WalkerFigure
            key={walker.person}
            walker={walker}
            waving={waving}
            delay={i * NEXT}
            onWaved={i === walkers.length - 1 ? () => setWaving(false) : undefined}
          />
        ))}
        <HitArea {...groupBox(walkers)} onHit={() => setWaving(true)} />
      </g>
    </g>
  );
};

// U Bein: a long teak footbridge on uneven posts, with people crossing it.
export const Bridge = memo(() => (
  <>
    <Layer depth={DEPTH}>
      <image href={bridge} x="-610" y="308.6" width="2828.3" height="200.7" />
    </Layer>
    <Layer depth={DEPTH} color={TEAK}>
      {CROWD.map((group) => (
        <Crossing key={group.at} group={group} />
      ))}
    </Layer>
  </>
));
