import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CLICK, driftFrom } from "../src/lib/pond.ts";

describe("driftFrom", () => {
  const hand = { x: 100, y: 100 };

  it("pushes flowers away from the hand, near ones further", () => {
    const near = driftFrom(hand, { x: 120, y: 100 }, CLICK)!;
    const far = driftFrom(hand, { x: 400, y: 100 }, CLICK)!;
    assert.ok(near.x > far.x && far.x > 0);
    assert.ok(driftFrom(hand, { x: 60, y: 100 }, CLICK)!.x < 0);
  });

  it("leaves flowers out of reach alone", () => {
    assert.equal(driftFrom(hand, { x: 100 + CLICK.reach + 1, y: 100 }, CLICK), null);
  });

  it("copes with a hand right on the flower", () => {
    assert.deepEqual(driftFrom(hand, hand, CLICK), { x: 0, y: 0 });
  });
});
