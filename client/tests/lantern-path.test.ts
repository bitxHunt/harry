import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { lanternPath, pointAtHeight, toSvgPath } from "../src/lib/lantern-path.ts";

const start = { x: 780, y: 60 };
const stops = [
  { x: 720, y: 420 },
  { x: 720, y: 770 },
  { x: 720, y: 1130 },
  { x: 720, y: 1400 },
];
const wide = lanternPath({ start, stops, swing: 120, headingX: 828 });
const narrow = lanternPath({ start: { x: 40, y: 150 }, stops: stops.map(({ y }) => ({ x: 40, y })), swing: 12 });

describe("lanternPath", () => {
  it("passes through every lantern", () => {
    for (const stop of stops) {
      const { x, y } = pointAtHeight(wide, stop.y);
      assert.ok(Math.abs(x - stop.x) < 0.1);
      assert.ok(Math.abs(y - stop.y) < 0.1);
    }
  });

  it("is one line without gaps", () => {
    for (let i = 1; i < wide.length; i++) assert.deepEqual(wide[i].from, wide[i - 1].to);
    assert.match(toSvgPath(wide), /^M780\.0 60\.0C[^M]*720\.0 1400\.0$/);
  });

  it("swings out to both sides", () => {
    const xs = Array.from({ length: 60 }, (_, i) => pointAtHeight(narrow, 150 + i * 20).x);
    assert.ok(Math.min(...xs) < 39);
    assert.ok(Math.max(...xs) > 41);
  });
});

describe("pointAtHeight", () => {
  it("keeps the flame level with the reader", () => {
    for (const path of [wide, narrow]) {
      for (let height = 160; height < 1400; height += 13) {
        assert.ok(Math.abs(pointAtHeight(path, height).y - height) < 0.1);
      }
    }
  });

  it("stays on the path above its start and below its end", () => {
    assert.deepEqual(pointAtHeight(wide, -500), start);
    assert.deepEqual(pointAtHeight(wide, Infinity), stops[3]);
  });
});
