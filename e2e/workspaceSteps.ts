import { expect, type Page } from "@playwright/test";

import { LOGGED_IN_USER, mockMe, OK } from "./loginSteps";

export const profileMenu = (page: Page) => page.getByTestId("profile-menu");
export const dropdownButton = (page: Page) => page.getByRole("button", { name: "Profilmenü" });
export const dropdown = (page: Page) => page.getByTestId("profile-dropdown");
export const dimmedPage = (page: Page) => page.getByTestId("dimmed-page");
export const profileItem = (page: Page) =>
  page.getByRole("button", { name: "Profil", exact: true });

export async function openAppAs(page: Page, user: typeof LOGGED_IN_USER) {
  await mockMe(page, { status: OK, body: user });
  await page.goto("/");
}

export async function openDropdown(page: Page, user = LOGGED_IN_USER) {
  await openAppAs(page, user);
  await dropdownButton(page).click();
  await expect(dropdown(page)).toBeVisible();
}
