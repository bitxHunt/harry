import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { beamBetween, MOTE_DRIFT_S } from "../src/lib/beam.ts";

const lens = { left: 400, top: 300, right: 410, bottom: 400 };

describe("beamBetween", () => {
  it("lights the near edge of a screen beside the projector", () => {
    const { path, from, to } = beamBetween(lens, { left: 600, top: 50, right: 1200, bottom: 650 }, false);
    assert.equal(path, "M406.0 304.0L600.0 50.0L600.0 650.0L406.0 396.0Z");
    assert.deepEqual(from, { x: 406, y: 350 });
    assert.deepEqual(to, { x: 600, y: 350 });
  });

  it("lights the top of a screen below the projector", () => {
    const { path } = beamBetween(lens, { left: 0, top: 500, right: 1000, bottom: 900 }, true);
    assert.equal(path, "M406.0 304.0L1000.0 500.0L300.0 500.0L406.0 396.0Z");
  });

  it("keeps every mote between the lens and the screen", () => {
    const { motes } = beamBetween(lens, { left: 600, top: 50, right: 1200, bottom: 650 }, false);
    for (const { x, y, start } of motes) {
      const share = (x - 406) / (600 - 406);
      assert.ok(share > 0 && share < 1);
      assert.ok(y > 350 - 300 * share && y < 350 + 300 * share);
      assert.ok(start >= 0 && start < MOTE_DRIFT_S);
    }
  });
});
