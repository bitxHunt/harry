import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { seededRandom } from "../src/lib/random.ts";

describe("seededRandom", () => {
  it("repeats the same numbers for the same seed", () => {
    const a = seededRandom(23);
    const b = seededRandom(23);
    for (let i = 0; i < 100; i++) assert.equal(a(), b());
  });

  it("stays between 0 and 1 and spreads evenly", () => {
    const random = seededRandom(7);
    const values = Array.from({ length: 10_000 }, random);
    assert.ok(values.every((v) => v > 0 && v < 1));
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    assert.ok(Math.abs(mean - 0.5) < 0.02);
  });
});
