import { expect, type Page, test } from "@playwright/test";

import { boxOf, settledBoxOf } from "./boxes";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import { openAppAs, profileMenu } from "./workspaceSteps";

const DROPDOWN_WIDTH = 282;
const DROPDOWN_HEIGHT = 181;
const GAP_BELOW_PROFILE_MENU = 16;
const OVERHANG_RIGHT_OF_PROFILE_MENU = 15;
const SPOT_BESIDE_THE_DROPDOWN = { x: 100, y: 500 };

const dropdownButton = (page: Page) => page.getByRole("button", { name: "Profilmenü" });
const dropdown = (page: Page) => page.getByTestId("profile-dropdown");
const dimmedPage = (page: Page) => page.getByTestId("dimmed-page");
const profileItem = (page: Page) => page.getByRole("button", { name: "Profil", exact: true });
const logOutItem = (page: Page) => page.getByRole("button", { name: "Log out" });

async function openDropdown(page: Page) {
  await openAppAs(page, LOGGED_IN_USER);
  await dropdownButton(page).click();
  await expect(dropdown(page)).toBeVisible();
}

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("the dropdown stays closed until the arrow is clicked", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(dropdownButton(page)).toHaveAttribute("aria-expanded", "false");
  await expect(dropdown(page)).toBeHidden();
  await expect(dimmedPage(page)).toBeHidden();
});

test("clicking the arrow opens the dropdown with Profil and Log out", async ({ page }) => {
  await openDropdown(page);

  await expect(dropdownButton(page)).toHaveAttribute("aria-expanded", "true");
  await expect(profileItem(page)).toBeVisible();
  await expect(logOutItem(page)).toBeVisible();
});

test("the open dropdown dims the whole page behind it", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openDropdown(page);

  await expect(dimmedPage(page)).toBeVisible();
  const dimmed = await boxOf(dimmedPage(page));
  expect(dimmed).toEqual({ x: 0, y: 0, ...DESKTOP });
});

test("clicking beside the dropdown closes it", async ({ page }) => {
  await openDropdown(page);

  await page.mouse.click(SPOT_BESIDE_THE_DROPDOWN.x, SPOT_BESIDE_THE_DROPDOWN.y);

  await expect(dropdown(page)).toBeHidden();
  await expect(dimmedPage(page)).toBeHidden();
  await expect(dropdownButton(page)).toHaveAttribute("aria-expanded", "false");
});

test("Escape closes the dropdown and gives the focus back to the arrow", async ({ page }) => {
  await openDropdown(page);
  await profileItem(page).focus();

  await page.keyboard.press("Escape");

  await expect(dropdown(page)).toBeHidden();
  await expect(dropdownButton(page)).toBeFocused();
});

test("the dropdown matches the design below the profile menu at 1920 × 1080", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openDropdown(page);

  const menu = await boxOf(profileMenu(page));
  const box = await settledBoxOf(dropdown(page));
  expect(box.width).toBeCloseTo(DROPDOWN_WIDTH, 0);
  expect(box.height).toBeCloseTo(DROPDOWN_HEIGHT, 0);
  expect(box.y).toBeCloseTo(menu.y + menu.height + GAP_BELOW_PROFILE_MENU, 0);
  expect(box.x + box.width).toBeCloseTo(menu.x + menu.width + OVERHANG_RIGHT_OF_PROFILE_MENU, 0);
});

test("the open dropdown fits on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openDropdown(page);

  const box = await settledBoxOf(dropdown(page));
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width);
  await expectNoHorizontalScroll(page);
});
