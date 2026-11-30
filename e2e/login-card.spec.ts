import { expect, test } from "@playwright/test";

import { boxOf } from "./boxes";
import { emailInput, passwordInput } from "./signUpSteps";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";

const CARD_INNER_WIDTH = 500;
const SPACE_BETWEEN_LOGIN_PARTS = 43;

test("the login card shows the fields, the Google login and both login buttons", async ({
  page,
}) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: "Anmeldung" })).toBeVisible();
  await expect(emailInput(page)).toHaveAttribute("type", "email");
  await expect(passwordInput(page)).toHaveAttribute("autocomplete", "current-password");
  await expect(page.getByRole("button", { name: "Passwort vergessen?" })).toBeVisible();
  await expect(page.getByText("ODER", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Anmelden mit Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Anmelden", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Gäste-Login" })).toBeVisible();
});

test("the Google login and the buttons keep the Figma spacing", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/login");

  const google = await boxOf(page.getByRole("button", { name: "Anmelden mit Google" }));
  const loginButton = await boxOf(page.getByRole("button", { name: "Anmelden", exact: true }));

  expect(google.width).toBe(CARD_INNER_WIDTH);
  expect(loginButton.y - (google.y + google.height)).toBeCloseTo(SPACE_BETWEEN_LOGIN_PARTS, 0);
});

test("the login card does not overflow on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/login");

  await expectNoHorizontalScroll(page);
});
