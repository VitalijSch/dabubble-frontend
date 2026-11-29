import type { Locator } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

export async function boxOf(element: Locator): Promise<Box> {
  const box = await element.boundingBox();
  if (box === null) throw new Error(`${element} is not visible, so it has no box`);
  return box;
}

export async function positionInside(card: Box, element: Locator) {
  const { x, y } = await boxOf(element);
  return { x: Math.round(x - card.x), y: Math.round(y - card.y) };
}
