import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lanternField } from "../src/lib/lanterns.ts";

const field = lanternField({ count: 46, offset: 0.13, size: [0.11, 0.2], rise: [52, 66], strength: 0.85, kind: "tiny" });

describe("lanternField", () => {
  it("keeps every lantern on the page, already on its way up", () => {
    assert.equal(field.length, 46);
    for (const l of field) {
      assert.ok(l.x >= 1 && l.x <= 99);
      assert.ok(l.rise >= 52 && l.rise <= 66);
      assert.ok(l.start >= 0 && l.start <= l.rise);
    }
  });

  it("leaves no wide empty strip of sky", () => {
    const places = field.map((l) => l.x).sort((a, b) => a - b);
    const gaps = places.slice(1).map((x, i) => x - places[i]);
    assert.ok(Math.max(...gaps) < 5);
  });

  it("is fainter behind the words", () => {
    for (const l of field) assert.equal(l.strength, l.x < 1 + 0.46 * 98 ? 0.85 * 0.72 : 0.85);
  });
});
