import { expect, type Page, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const profileMenu = (page: Page) => page.getByTestId("profile-menu");

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the header shows the logo and the profile menu", async ({ page }) => {
  await page.goto("/");

  const header = page.getByRole("banner");
  await expect(header.getByRole("img", { name: "DABubble" })).toBeVisible();
  await expect(profileMenu(page).getByText("Frederik Beck")).toBeVisible();
  await expect(profileMenu(page).getByRole("img", { name: "Profilbild" })).toBeVisible();
  await expect(profileMenu(page).getByText("Online")).toBeAttached();
});

test("the profile menu matches the Figma position at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/");

  const menu = await boxOf(profileMenu(page));
  expect(menu.y).toBeCloseTo(25, 0);
  expect(menu.height).toBeCloseTo(70, 0);
  expect(menu.x + menu.width).toBeCloseTo(DESKTOP.width - 34, 0);
});

test("the header does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");

  await expectNoHorizontalScroll(page);
});
