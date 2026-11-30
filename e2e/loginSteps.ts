import { expect, type Page } from "@playwright/test";

const INTRO_PLAYS_AT_MOST_MS = 5_000;

export const loginButton = (page: Page) =>
  page.getByRole("button", { name: "Anmelden", exact: true });

export async function openLoginAfterIntro(page: Page) {
  await page.goto("/login");
  await expect(page.getByTestId("intro")).toBeHidden({ timeout: INTRO_PLAYS_AT_MOST_MS });
}
