import { memo, type MouseEvent } from "react";
import glints from "@/assets/art/landing/glints.webp";
import { HitArea } from "./hit-area";
import { Layer } from "./layer";

interface LakeProps {
  onSplash: (event: MouseEvent) => void;
}

export const Lake = memo(({ onSplash }: LakeProps) => (
  <Layer depth={-10}>
    <defs>
      <linearGradient id="lake-water" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#b98c47" />
        <stop offset="1" stopColor="#6b431b" />
      </linearGradient>
    </defs>
    <path
      d="M-600 500V440C-300 404-60 430 140 420 330 410 430 392 600 404 760 414 860 384 1040 396 1220 406 1330 380 1500 394 1700 408 1900 388 2200 414V500Z"
      fill="#8f672c"
      opacity=".55"
    />
    <path d="M-600 466H2200V600H-600Z" fill="url(#lake-water)" />
    <image href={glints} x="153.6" y="464" width="1215" height="91.3" />
    <HitArea x={-600} y={464} width={2800} height={136} onHit={onSplash} />
  </Layer>
));
