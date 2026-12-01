import { expect, type Page } from "@playwright/test";

export const DESKTOP = { width: 1920, height: 1080 };
export const LAPTOP = { width: 1440, height: 900 };
export const PHONE = { width: 375, height: 667 };
export const SMALL_PHONE = { width: 320, height: 568 };
export const TALL_PHONE = { width: 375, height: 812 };

export async function expectNoHorizontalScroll(page: Page) {
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}

export async function expectNoVerticalScroll(page: Page) {
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(scrollHeight).toBeLessThanOrEqual(page.viewportSize()?.height ?? 0);
}
