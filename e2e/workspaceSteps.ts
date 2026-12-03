import { expect, type Page } from "@playwright/test";

import { LOGGED_IN_USER, mockCsrf, mockMe, OK } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer } from "./signUpSteps";

export const profileMenu = (page: Page) => page.getByTestId("profile-menu");
export const dropdownButton = (page: Page) => page.getByRole("button", { name: "Profilmenü" });
export const dropdown = (page: Page) => page.getByTestId("profile-dropdown");
export const dimmedPage = (page: Page) => page.getByTestId("dimmed-page");
export const profileItem = (page: Page) =>
  page.getByRole("button", { name: "Profil", exact: true });
export const logOutItem = (page: Page) => page.getByRole("button", { name: "Log out" });
export const profileCard = (page: Page) =>
  page.getByRole("dialog", { name: "Profil", exact: true });
export const editButton = (page: Page) =>
  profileCard(page).getByRole("button", { name: "Bearbeiten" });

export async function mockLogOut(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, "/api/v1/auth/logout/", (request) => request.method(), answer);
}

export async function openAppAs(page: Page, user: typeof LOGGED_IN_USER) {
  await mockMe(page, { status: OK, body: user });
  await page.goto("/");
}

export async function openDropdown(page: Page, user = LOGGED_IN_USER) {
  await openAppAs(page, user);
  await dropdownButton(page).click();
  await expect(dropdown(page)).toBeVisible();
}

export async function openProfileCard(page: Page, user = LOGGED_IN_USER) {
  await openDropdown(page, user);
  await profileItem(page).click();
  await expect(profileCard(page)).toBeVisible();
}
