import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TORN_HEIGHT, TORN_WIDTH, tornEdges } from "../src/lib/torn-edge.ts";

describe("tornEdges", () => {
  for (const [side, path] of Object.entries(tornEdges)) {
    it(`tears the paper from one side to the other (${side})`, () => {
      const points = [...path.matchAll(/L([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
      assert.ok(points.length > 50);
      assert.equal(points.at(-1)?.[0], 0);
      for (let i = 1; i < points.length; i++) assert.ok(points[i][0] < points[i - 1][0]);
      for (const [x, y] of points) {
        assert.ok(x < TORN_WIDTH);
        assert.ok(y > 0 && y < TORN_HEIGHT);
      }
    });
  }
});
