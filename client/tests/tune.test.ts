import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { notePose, PITCHES, STAFF_LINES, staffPath } from "../src/lib/tune.ts";

const size = { width: 700, height: 200 };
const heights = (line: number, time: number) =>
  [...staffPath(size, line, time).matchAll(/[ML][\d.]+ (-?[\d.]+)/g)].map((match) => Number(match[1]));

describe("tune", () => {
  it("leaves the record player as one point and fans out", () => {
    const lines = STAFF_LINES.map((line) => heights(line, 0));
    assert.equal(new Set(lines.map((line) => line[0])).size, 1);
    const ends = lines.map((line) => line.at(-1)!);
    for (let i = 1; i < ends.length; i++) assert.ok(ends[i] > ends[i - 1] + 10);
  });

  it("keeps every note on the page, and hidden where it comes and goes", () => {
    for (let time = 0; time < 40000; time += 330) {
      PITCHES.forEach((_, note) => {
        const { x, opacity } = notePose(size, note, time);
        assert.ok(x >= 0 && x < size.width);
        assert.ok(opacity >= 0 && opacity <= 1);
        if (x < 5 || x > size.width - 5) assert.ok(opacity < 0.1);
      });
    }
  });

  it("puts a note on its staff line", () => {
    const { x, y } = notePose(size, 0, 1000);
    const line = heights(PITCHES[0], 1000);
    assert.ok(Math.abs(line[Math.round(x / 14)] - y) < 3);
  });
});
