import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { brushPast, cardDrop, hangCards, pressCard, shakeBranch, stepSwing, type Swing } from "../src/lib/card-swing.ts";

const FRAME = 1 / 60;
const boxes = [
  { left: 0, top: 0, width: 430, height: 270 },
  { left: 570, top: 0, width: 430, height: 270 },
];

const run = (swing: Swing, seconds: number, onFrame = () => {}) => {
  for (let now = 0; now < seconds; now += FRAME) {
    stepSwing(swing, FRAME, now);
    onFrame();
  }
};

describe("card swing", () => {
  it("moves the branch and both cards when the branch is shaken, then the branch comes to rest", () => {
    const shaken = hangCards();
    const calm = hangCards();
    shakeBranch(shaken, 8);
    run(shaken, 0.15);
    run(calm, 0.15);
    assert.ok(Math.abs(shaken.branch.angle) > 0.3);
    shaken.cards.forEach((card, i) => assert.ok(Math.abs(card.angle - calm.cards[i].angle) > 0.5));
    run(shaken, 8);
    assert.ok(Math.abs(shaken.branch.angle) < 0.01);
  });

  it("never swings or turns too far, however hard it is pushed", () => {
    const swing = hangCards();
    run(swing, 5, () => {
      brushPast(swing, boxes, 200, 100, 90, -90);
      for (const card of swing.cards) {
        assert.ok(Math.abs(card.angle) <= 7);
        assert.ok(Math.abs(card.turn) <= 16);
      }
    });
  });

  it("stays calm after a long pause between frames", () => {
    const swing = hangCards();
    shakeBranch(swing, 8);
    stepSwing(swing, 30, 30);
    assert.ok(Math.abs(swing.branch.angle) < 1);
  });

  it("only moves cards near the pointer", () => {
    const swing = hangCards();
    brushPast(swing, boxes, 100, 100, 2, 0);
    assert.notEqual(swing.cards[0].speed, 0);
    assert.equal(swing.cards[1].speed, 0);
  });

  it("pushes away the side that is pressed", () => {
    const [left, right] = hangCards().cards;
    pressCard(left, boxes[0], 20);
    pressCard(right, boxes[1], 980);
    assert.ok(left.speed < 0);
    assert.ok(right.speed > 0);
  });

  it("lowers a card more the further it hangs from the end the branch turns around", () => {
    assert.equal(Math.abs(cardDrop(0, 900)), 0);
    assert.ok(cardDrop(-1, 900) > cardDrop(-1, 300));
    assert.ok(cardDrop(1, 300) < 0);
  });
});
