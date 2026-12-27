import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { choosePlace, FLY_IN_MS, flyInPose, flyInPoses, nearScreen, planTrip, tripPose, type Perch, type Pose } from "../src/lib/moth-path.ts";

const VIEWS = [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
  { width: 2560, height: 1300 },
];

const near = (actual: number, expected: number, slack = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= slack, `${actual} is not ${expected}`);

const isAt = (pose: Pose, perch: Perch) => {
  near(pose.x, perch.x);
  near(pose.y, perch.y);
  near(pose.width, perch.width);
  near(pose.angle, perch.angle);
  near(pose.wing, 1, 0.03);
};

describe("the flight from the card", () => {
  for (const view of VIEWS) {
    const from = { x: view.width / 2, y: view.height / 2, width: view.height * 0.5, angle: 0 };
    const to = { x: view.width * 0.5, y: view.height * 0.24, width: 60, angle: 20 };

    it(`leaves the card and lands on the name exactly at ${view.width}px`, () => {
      isAt(flyInPose(from, to, view, 0), from);
      isAt(flyInPose(from, to, view, FLY_IN_MS), to);
      near(flyInPose(from, to, view, FLY_IN_MS).wing, 1);
    });

    it(`slows down before it lands at ${view.width}px`, () => {
      const poses = flyInPoses(from, to, view);
      const last = poses[poses.length - 2];
      assert.ok(Math.hypot(last.x - to.x, last.y - to.y) < 0.5);
      assert.ok(Math.abs(last.wing - 1) < 0.05);
    });
  }
});

describe("a trip between two places", () => {
  const from = { x: 700, y: 220, width: 114, angle: 20 };
  const to = { x: 1230, y: 160, width: 66, angle: -16 };
  const trip = planTrip(from, to);

  it("starts and ends exactly at the places", () => {
    isAt(tripPose(trip, to, 0), from);
    isAt(tripPose(trip, to, trip.duration), to);
    isAt(tripPose(trip, to, trip.duration + 50), to);
  });

  it("lands on a place that moved while it was flying", () => {
    const moved = { x: to.x - 12, y: to.y - 640 };
    isAt(tripPose(trip, moved, trip.duration), { ...to, ...moved });
  });

  it("takes longer for further places, up to a limit", () => {
    assert.ok(planTrip(from, { ...to, x: 800, y: 220 }).duration < trip.duration);
    assert.equal(planTrip(from, { ...to, x: 9000, y: 220 }).duration, 2100);
  });

  it("starts at the edge of the screen when its place has scrolled away", () => {
    const start = nearScreen({ ...from, y: -3000 }, { width: 1440, height: 900 });
    assert.deepEqual(start, { ...from, y: -50 });
  });
});

describe("choosePlace", () => {
  it("stays put while its place is comfortable", () => {
    assert.equal(choosePlace([0.25, 0.4], 0), 0);
  });

  it("moves when a clearly better place arrives", () => {
    assert.equal(choosePlace([0.06, 0.45], 0), 1);
    assert.equal(choosePlace([-0.5, 0.9, 2], 0), 1);
  });

  it("never flies to a place that cannot be seen", () => {
    assert.equal(choosePlace([-2, 1.4, 0.99], 0), 0);
  });

  it("finds a place when it has none yet", () => {
    assert.equal(choosePlace([-1, 0.7, 0.5], -1), 2);
    assert.equal(choosePlace([-1], -1), -1);
  });
});
