// A branch on a spring, with cards hanging from it like pendulums. Angles are degrees, lengths px,
// times seconds. Everything is changed in place: this runs on every frame.

export interface HangingCard {
  /** swing from side to side */
  angle: number;
  speed: number;
  /** turn around the string */
  turn: number;
  turnSpeed: number;
  /** 0 to 1: how much the pointer has stirred it lately; a stirred card swings faster */
  stir: number;
  /** pull back to the middle */
  spring: number;
  /** so the cards do not sway together in the breeze */
  phase: number;
  /** sideways push per unit of branch movement */
  answer: number;
}

export interface Swing {
  branch: { angle: number; speed: number };
  cards: HangingCard[];
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const MAX_ANGLE = 7;
const MAX_TURN = 16;
const LONGEST_STEP = 0.032;
/** px around a card in which the pointer still moves the air */
const REACH = 260;
const MAX_POINTER_SPEED = 4;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export const hangCards = (): Swing => {
  const still = { speed: 0, turn: 0, turnSpeed: 0, stir: 0 };
  return {
    branch: { angle: 0, speed: 0 },
    cards: [
      { ...still, angle: 2, spring: 33, phase: 0, answer: 1.7 },
      { ...still, angle: -2, spring: 30, phase: 2.1, answer: -1.5 },
    ],
  };
};

/** Moves everything on by the time since the last frame. `now` only drives the breeze. */
export const stepSwing = ({ branch, cards }: Swing, elapsed: number, now: number) => {
  const dt = Math.min(LONGEST_STEP, elapsed);
  branch.speed += (-90 * branch.angle - 2.6 * branch.speed) * dt;
  branch.angle += branch.speed * dt;

  for (const card of cards) {
    card.stir *= Math.exp(-1.5 * dt);
    const pull = -card.spring * (1 + 7 * card.stir) * card.angle;
    const drag = -(1.9 + 2 * card.stir) * card.speed;
    const breeze = Math.sin(now / 0.9 + card.phase) * 16;
    card.speed += (pull + drag + breeze) * dt;
    card.angle += card.speed * dt;
    if (Math.abs(card.angle) > MAX_ANGLE) {
      card.angle = clamp(card.angle, MAX_ANGLE);
      card.speed *= -0.35;
    }
    card.turnSpeed += (-60 * card.turn - 4.2 * card.turnSpeed) * dt;
    card.turn = clamp(card.turn + card.turnSpeed * dt, MAX_TURN);
  }
};

/** Something shook the branch: a click, or the moth landing on it. */
export const shakeBranch = ({ branch, cards }: Swing, strength: number) => {
  branch.speed += strength;
  for (const card of cards) card.speed += card.answer * strength;
};

/** How far a card moves down when the branch turns around its far end. */
export const cardDrop = (branchAngle: number, distanceToEnd: number) =>
  -Math.sin((branchAngle * Math.PI) / 180) * distanceToEnd;

/** The pointer passed at (x, y) with a speed in px per ms. Near cards are blown along. */
export const brushPast = ({ cards }: Swing, boxes: Box[], x: number, y: number, speedX: number, speedY: number) => {
  const vx = clamp(speedX, MAX_POINTER_SPEED);
  const vy = clamp(speedY, MAX_POINTER_SPEED);
  cards.forEach((card, i) => {
    const { left, top, width, height } = boxes[i];
    const distance = Math.hypot(Math.max(left - x, 0, x - left - width), Math.max(top - y, 0, y - top - height));
    const near = Math.max(0, 1 - distance / REACH);
    if (near === 0) return;
    const side = (x - left - width / 2) / width;
    card.stir = Math.min(1, card.stir + (Math.abs(vx) + Math.abs(vy)) * 0.022 * near);
    card.speed -= (vx + vy * side * 0.8) * (5 + 9 * card.stir) * near * near;
    card.turnSpeed += vx * (9 + 8 * card.stir) * near * near;
  });
};

/** A press on a card pushes that side of it away. */
export const pressCard = (card: HangingCard, box: Box, x: number) => {
  card.speed += x < box.left + box.width / 2 ? -17 : 17;
};
