import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { gustDelay, swayFrames } from "../src/lib/gust.ts";

describe("gust", () => {
  it("starts and ends upright, and each swing is smaller than the last", () => {
    const degrees = swayFrames(4).map((frame) => parseFloat(frame.rotate));
    assert.equal(degrees[0], 0);
    assert.equal(degrees.at(-1), 0);
    const swings = degrees.slice(1, -1).map(Math.abs);
    assert.equal(swings[0], 4);
    for (let i = 1; i < swings.length; i++) assert.ok(swings[i] < swings[i - 1]);
  });

  it("reaches far trees later, up to a limit", () => {
    assert.equal(gustDelay(0, 90, 700), 90);
    assert.equal(gustDelay(200, 0, 600), 100);
    assert.equal(gustDelay(5000, 90, 700), 700);
  });
});
