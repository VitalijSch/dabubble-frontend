const FULL_TURN_IN_DEGREES = 360;
const TOP_OF_THE_CIRCLE_IN_DEGREES = -90;
const DIGITS_KEPT = 10_000;

export type PlaceOnCircle = { x: number; y: number };

export function placeOnCircle(index: number, count: number): PlaceOnCircle {
  const degrees = TOP_OF_THE_CIRCLE_IN_DEGREES + (FULL_TURN_IN_DEGREES * index) / count;
  const radians = (degrees * Math.PI) / (FULL_TURN_IN_DEGREES / 2);
  return { x: rounded(Math.cos(radians)), y: rounded(Math.sin(radians)) };
}

function rounded(share: number): number {
  return Math.round(share * DIGITS_KEPT) / DIGITS_KEPT;
}

export function neighbourIndex(index: number, step: number, count: number): number {
  return (index + step + count) % count;
}
