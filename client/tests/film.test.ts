import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { filmFits, filmPosition, progressOfFrame, windTowards } from "../src/lib/film.ts";

const FRAMES = 3;

describe("filmPosition", () => {
  it("starts on the first frame and ends on the last", () => {
    assert.deepEqual(filmPosition(0, FRAMES), { at: 0, leak: 0 });
    assert.deepEqual(filmPosition(1, FRAMES), { at: 2, leak: 0 });
  });

  it("holds a frame still in the middle of its turn", () => {
    for (let frame = 0; frame < FRAMES; frame++) {
      for (const nudge of [-0.05, 0, 0.05]) {
        const { at, leak } = filmPosition(progressOfFrame(frame, FRAMES) + nudge, FRAMES);
        assert.equal(at, frame);
        assert.equal(leak, 0);
      }
    }
  });

  it("only ever rolls forward while the reader scrolls down", () => {
    let last = 0;
    for (let progress = 0; progress <= 1; progress += 0.005) {
      const { at } = filmPosition(progress, FRAMES);
      assert.ok(at >= last);
      last = at;
    }
  });

  it("leaks the most light halfway between two frames", () => {
    const { at, leak } = filmPosition(1 / 3, FRAMES);
    assert.ok(Math.abs(at - 0.5) < 1e-9);
    assert.ok(Math.abs(leak - 0.85) < 1e-9);
  });

  it("stays put with a single frame", () => {
    assert.deepEqual(filmPosition(0.7, 1), { at: 0, leak: 0 });
  });
});

describe("windTowards", () => {
  it("is as fast on a 120 Hz screen as on a 60 Hz one", () => {
    const once = windTowards(0, 1, 1000 / 60);
    const twice = windTowards(windTowards(0, 1, 1000 / 120), 1, 1000 / 120);
    assert.ok(Math.abs(once - 0.2) < 1e-9);
    assert.ok(Math.abs(once - twice) < 1e-9);
  });

  it("arrives instead of creeping closer for ever", () => {
    let progress = 1;
    let steps = 0;
    while (progress !== 0.25 && steps < 100) {
      progress = windTowards(progress, 0.25);
      steps++;
    }
    assert.equal(progress, 0.25);
    assert.ok(steps < 60);
  });
});

describe("filmFits", () => {
  it("asks for more height where the projector stands above the screen", () => {
    assert.equal(filmFits(1280, 600), true);
    assert.equal(filmFits(1280, 559), false);
    assert.equal(filmFits(390, 844), true);
    assert.equal(filmFits(390, 667), false);
  });
});
