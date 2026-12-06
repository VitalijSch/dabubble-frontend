import type { Page } from "@playwright/test";

import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  BAD_REQUEST,
  EMAIL_TAKEN,
  emailInput,
  fillSignUp,
  mockSignUpCheck,
  passwordInput,
  nextStepButton,
} from "./signUpSteps";
import { DESKTOP } from "./viewports";

const showButton = (page: Page) => page.getByRole("button", { name: "Passwort anzeigen" });
const hideButton = (page: Page) => page.getByRole("button", { name: "Passwort verbergen" });

test("the lock turns into the eye once something is typed, same size and place", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/sign-up");
  const lock = page.locator("label", { has: passwordInput(page) }).locator("svg");
  await expect(lock).toBeVisible();
  await expect(showButton(page)).toHaveCount(0);
  const lockBox = await boxOf(lock);

  await passwordInput(page).pressSequentially("g");
  await expect(lock).toHaveCount(0);
  const eyeBox = await boxOf(showButton(page).locator("svg"));
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(eyeBox[key]).toBeCloseTo(lockBox[key], 0);
  }

  await passwordInput(page).press("Backspace");
  await expect(showButton(page)).toHaveCount(0);
  await expect(lock).toBeVisible();
});

test("emptying the field hides the password again", async ({ page }) => {
  await page.goto("/sign-up");
  await passwordInput(page).pressSequentially("geheim");
  await showButton(page).click();
  await expect(passwordInput(page)).toHaveAttribute("type", "text");

  await passwordInput(page).fill("");
  await passwordInput(page).pressSequentially("neu");

  await expect(passwordInput(page)).toHaveAttribute("type", "password");
});

test("the eye shows what was typed and hides it again", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(passwordInput(page)).toHaveAttribute("type", "password");

  await passwordInput(page).pressSequentially("kurz");
  await showButton(page).click();
  await expect(passwordInput(page)).toHaveAttribute("type", "text");
  await expect(passwordInput(page)).toHaveValue("kurz");
  await expect(passwordInput(page)).toBeFocused();
  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");

  await passwordInput(page).pressSequentially("1234");
  await hideButton(page).click();
  await expect(passwordInput(page)).toHaveAttribute("type", "password");
  await expect(passwordInput(page)).toHaveValue("kurz1234");
});

test("the eye works with the keyboard", async ({ page }) => {
  await page.goto("/sign-up");
  await passwordInput(page).fill("geheim123");
  await passwordInput(page).press("Tab");
  await expect(showButton(page)).toBeFocused();

  await page.keyboard.press("Enter");

  await expect(passwordInput(page)).toHaveAttribute("type", "text");
  await expect(hideButton(page)).toBeFocused();
});

test("a shown password stays shown when Weiter is clicked", async ({ page }) => {
  await mockSignUpCheck(page, { status: BAD_REQUEST, body: { email: [EMAIL_TAKEN] } });
  await page.goto("/sign-up");
  await fillSignUp(page);
  await showButton(page).click();

  await nextStepButton(page).click();

  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(passwordInput(page)).toHaveAttribute("type", "text");
  await expect(hideButton(page)).toBeVisible();
});
