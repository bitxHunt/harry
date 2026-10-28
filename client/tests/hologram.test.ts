import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HEX_ROW, TAU, dist, insidePolygon, measure, profile, spaced, sphere, type Vec } from "../src/components/hologram/geometry.ts";
import { TONE, type Shape } from "../src/components/hologram/shape.ts";
import { bridge } from "../src/components/hologram/shapes/bridge.ts";
import { bulb } from "../src/components/hologram/shapes/bulb.ts";
import { eightBall } from "../src/components/hologram/shapes/eight-ball.ts";
import { heart } from "../src/components/hologram/shapes/heart.ts";
import { orca } from "../src/components/hologram/shapes/orca.ts";
import { penguin } from "../src/components/hologram/shapes/penguin.ts";
import { pipeline } from "../src/components/hologram/shapes/pipeline.ts";

const nearest = (pts: Vec[]) => pts.map((p, i) => Math.min(...pts.map((q, j) => (i === j ? Infinity : dist(p, q)))));

describe("even samplers", () => {
  it("spreads sphere points evenly (no clumps, no gaps)", () => {
    const gaps = nearest(sphere(400, 1));
    assert.ok(Math.max(...gaps) / Math.min(...gaps) < 1.6, "nearest-neighbour gaps should vary little");
    sphere(50, 2).forEach((p) => assert.ok(Math.abs(Math.hypot(...p) - 2) < 1e-9));
  });

  it("places points at equal distances along a closed curve", () => {
    const circle = measure((t) => [Math.cos(TAU * t), Math.sin(TAU * t), 0], true).take(90);
    const steps = circle.map((p, i) => dist(p, circle[(i + 1) % circle.length]));
    assert.ok(Math.max(...steps) - Math.min(...steps) < 1e-3);
  });

  it("measures by length, not by t, so a curve that speeds up is not sparse", () => {
    const pts = measure((t) => [t * t, 0, 0]).take(20); // moves slowly at first, fast later
    const steps = pts.slice(1).map((p, i) => dist(p, pts[i]));
    assert.ok(Math.max(...steps) - Math.min(...steps) < 1e-3);
  });

  it("returns exactly the asked number of items", () => {
    for (const k of [1, 37, 500, 4200]) assert.equal(spaced(k, (h) => Array.from({ length: Math.round(1 / (h * h)) }, (_, i) => i)).length, k);
    assert.equal(spaced(0, () => [1]).length, 0);
  });

  it("lays profile rows one hex row apart along the side", () => {
    const rows = profile(0, 2, () => 0.5).rows(0.1); // a straight cylinder
    rows.slice(1).forEach((c, i) => assert.ok(Math.abs(c - rows[i] - 0.1 * HEX_ROW) < 0.01));
  });

  it("tests points against a polygon outline", () => {
    const square: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
    assert.ok(insidePolygon(square, 0.5, 0.5));
    assert.ok(!insidePolygon(square, 1.5, 0.5));
  });
});

describe("shapes", () => {
  const SHAPES: Record<string, (n: number) => Shape> = { orca, penguin, pipeline, bridge, bulb, heart, eightBall };
  for (const n of [2400, 4200]) {
    for (const [name, build] of Object.entries(SHAPES)) {
      it(`${name} fills ${n} particles inside the frame`, () => {
        const shape = build(n);
        assert.equal(shape.positions.length, n * 3);
        assert.equal(shape.tones.length, n);
        const check = (positions: Float32Array) => {
          for (let i = 0; i < n; i++) {
            const r = Math.hypot(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
            assert.ok(Number.isFinite(r) && r < 2.7, `particle ${i} at radius ${r}`);
          }
        };
        check(shape.positions);
        const drawn = shape.tones.filter((t) => t !== TONE.hidden).length;
        assert.ok(drawn > n * 0.45, `${drawn} of ${n} particles drawn`);
        if (shape.motion) {
          const later = new Float32Array(n * 3);
          shape.motion(later, 7.3);
          check(later);
        }
      });
    }
  }
});
