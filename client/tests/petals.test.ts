import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { petalsFrom } from "../src/lib/petals.ts";
import { seededRandom } from "../src/lib/random.ts";

const blossoms = [
  [0.59, 0.17],
  [0.3, 0.77],
  [0.7, 0.89],
] as const;

describe("petalsFrom", () => {
  it("starts every petal at a blossom, and uses them all", () => {
    const used = new Set<number>();
    for (const petal of petalsFrom(blossoms, seededRandom(5))) {
      const [across, besides] = petal.left.match(/-?[\d.]+(?:e-\d+)?/g)!.map(Number);
      const [down] = petal.top.match(/-?[\d.]+/g)!.map(Number);
      const blossom = blossoms.findIndex(([x, y]) => Math.abs(x * 100 - across) < 0.01 && Math.abs(y * 100 - down) < 0.01);
      assert.notEqual(blossom, -1);
      assert.ok(Math.abs(besides) <= 15);
      used.add(blossom);
    }
    assert.equal(used.size, blossoms.length);
  });

  it("lets every petal fall and fade out", () => {
    for (const { frames, timing } of petalsFrom(blossoms, seededRandom(9))) {
      assert.equal(frames[0].opacity, 1);
      assert.equal(frames.at(-1)?.opacity, 0);
      assert.match(frames.at(-1)!.transform, /, 200px\)/);
      assert.ok(timing.delay <= 300 && timing.duration >= 2300 && timing.duration <= 3200);
    }
  });
});
