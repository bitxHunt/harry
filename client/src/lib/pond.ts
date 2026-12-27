interface Point {
  x: number;
  y: number;
}

export interface Push {
  /** how far away a flower still feels it */
  reach: number;
  /** how far the nearest flower drifts */
  force: number;
}

export const CLICK: Push = { reach: 380, force: 34 };
export const PASSING_BY: Push = { reach: 130, force: 20 };

/** Where a flower drifts to when the water moves, or null when it is too far away to notice. */
export const driftFrom = (hand: Point, flower: Point, { reach, force }: Push): Point | null => {
  const dx = flower.x - hand.x;
  const dy = flower.y - hand.y;
  const distance = Math.hypot(dx, dy);
  if (distance > reach) return null;
  if (distance === 0) return { x: 0, y: 0 };
  const strength = force * (1 - (distance / reach) * 0.6);
  // Seen from the side, so it moves less up and down than across.
  return { x: (dx / distance) * strength * 0.8, y: (dy / distance) * strength * 0.25 };
};
