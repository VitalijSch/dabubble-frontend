import { expect, type Page } from "@playwright/test";

export const DESKTOP = { width: 1920, height: 1080 };
export const PHONE = { width: 375, height: 667 };
export const TALL_PHONE = { width: 375, height: 812 };

export async function expectNoHorizontalScroll(page: Page) {
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}
