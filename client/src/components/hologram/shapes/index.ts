import type { FormId } from "@/data";
import type { Shape } from "../shape.ts";
import { bridge } from "./bridge.ts";
import { bulb } from "./bulb.ts";
import { eightBall } from "./eight-ball.ts";
import { heart } from "./heart.ts";
import { orca } from "./orca.ts";
import { penguin } from "./penguin.ts";
import { pipeline } from "./pipeline.ts";

// The particle sculpture for each form in the hero.
const BUILDERS: Record<FormId, (n: number) => Shape> = {
  harry: orca,
  developer: penguin,
  devops: pipeline,
  pm: bridge,
  tutor: bulb,
  volunteer: heart,
  offduty: eightBall,
};

export const buildShape = (id: FormId, n: number): Shape => BUILDERS[id](n);
