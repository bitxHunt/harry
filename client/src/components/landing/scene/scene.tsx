import { useCallback, useRef, useState, type MouseEvent } from "react";
import { Bridge } from "./bridge";
import { Lake } from "./lake";
import { Splashes, type Splash } from "./splashes";
import { Trees } from "./trees";
import { WaterLights } from "./water-lights";
import styles from "./scene.module.css";

export const Scene = () => {
  const drawing = useRef<SVGSVGElement>(null);
  const nextId = useRef(0);
  const [splashes, setSplashes] = useState<Splash[]>([]);

  const splash = useCallback((event: MouseEvent) => {
    const toUnits = drawing.current?.getScreenCTM()?.inverse();
    if (!toUnits) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(toUnits);
    const id = nextId.current++;
    setSplashes((all) => [...all, { id, x, y }]);
  }, []);
  const remove = useCallback((id: number) => setSplashes((all) => all.filter((s) => s.id !== id)), []);

  return (
    <div className={styles.scene}>
      <Lake onSplash={splash} />
      <Bridge />
      <WaterLights />
      <Trees />
      <Splashes ref={drawing} splashes={splashes} onGone={remove} />
    </div>
  );
};
