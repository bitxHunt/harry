import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LOOPS, projectorPose, WIND_RADIUS } from "../src/lib/projector.ts";

const numberIn = (transform: string) => Number(/-?[\d.]+/.exec(transform)?.[0]);

describe("projectorPose", () => {
  it("moves the film from the left reel to the right one", () => {
    const start = projectorPose(0);
    const end = projectorPose(1);
    assert.ok(Math.abs(numberIn(start.leftWind) * WIND_RADIUS - 66) < 0.01);
    assert.ok(Math.abs(numberIn(start.rightWind) * WIND_RADIUS - 38) < 0.01);
    assert.equal(end.leftWind, start.rightWind);
    assert.equal(end.rightWind, start.leftWind);
  });

  it("pulls the same length of film through both loops", () => {
    const pose = projectorPose(0.4);
    const length = (transform: string, radius: number) => (numberIn(transform) / 360) * 2 * Math.PI * radius;
    const left = length(pose.leftLoop, LOOPS.left.radius);
    const right = length(pose.rightLoop, LOOPS.right.radius);
    assert.ok(left < 0);
    assert.ok(Math.abs(left - right) < 0.1);
  });
});
