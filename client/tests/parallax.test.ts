import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { glide } from "../src/lib/parallax.ts";

const FRAME = 1000 / 60;

describe("glide", () => {
  it("covers 9% of the distance in one 60 Hz frame", () => {
    assert.ok(Math.abs(glide(0, 1, FRAME) - 0.09) < 1e-9);
  });

  it("moves the same distance in the same time on faster screens", () => {
    let fast = -1;
    for (let i = 0; i < 4; i++) fast = glide(fast, 1, FRAME / 4);
    assert.ok(Math.abs(fast - glide(-1, 1, FRAME)) < 1e-9);
  });

  it("arrives and stops", () => {
    let at = -1;
    let steps = 0;
    while (at !== 0.4 && steps < 200) {
      at = glide(at, 0.4, FRAME);
      steps++;
    }
    assert.equal(at, 0.4);
  });
});
