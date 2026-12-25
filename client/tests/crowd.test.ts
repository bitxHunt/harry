import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CROWD, groupBox } from "../src/lib/crowd.ts";

describe("groupBox", () => {
  it("wraps one person with room to spare", () => {
    assert.deepEqual(groupBox([{ person: "man", step: 0 }]), { x: -14, y: -64, width: 28, height: 66 });
  });

  it("grows to cover whoever walks behind, and what they carry", () => {
    const box = groupBox([
      { person: "man", step: 0 },
      { person: "woman", step: 0, carries: "sunshade", behind: 17 },
    ]);
    assert.equal(box.x, -34);
    assert.equal(box.x + box.width, 14);
    assert.equal(box.y, -79);
  });
});

describe("the crowd", () => {
  it("starts on the bridge, walking both ways", () => {
    assert.ok(CROWD.every((g) => g.at > 0 && g.at < 1 && g.walkers.length > 0));
    assert.ok(CROWD.some((g) => g.direction === 1) && CROWD.some((g) => g.direction === -1));
  });
});
