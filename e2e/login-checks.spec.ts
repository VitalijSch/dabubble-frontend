import { expect, test } from "@playwright/test";

import { loginButton, openLoginAfterIntro } from "./loginSteps";
import { emailInput, NEW_USER, passwordInput } from "./signUpSteps";

const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";
const EMAIL_MISSING = "Bitte gib deine E-Mail-Adresse ein.";
const PASSWORD_MISSING = "Bitte gib ein Passwort ein.";

test("Anmelden on an empty form says what's missing and focuses the email", async ({ page }) => {
  await openLoginAfterIntro(page);

  await loginButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_MISSING);
  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(emailInput(page)).toBeFocused();
  await expect(passwordInput(page)).toHaveAccessibleDescription(PASSWORD_MISSING);
  await expect(page).toHaveURL(/\/login$/);
});

test("a message disappears once its field is filled in", async ({ page }) => {
  await openLoginAfterIntro(page);
  await loginButton(page).click();

  await passwordInput(page).pressSequentially(NEW_USER.password);

  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
});

test("an email is checked when leaving the field, not while typing it", async ({ page }) => {
  await openLoginAfterIntro(page);

  await emailInput(page).pressSequentially("frederik");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");

  await emailInput(page).blur();
  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);

  await emailInput(page).pressSequentially("@beispiel.de");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
});

test("a short password gets no message, because only the backend can judge it", async ({
  page,
}) => {
  await openLoginAfterIntro(page);

  await passwordInput(page).pressSequentially("kurz");
  await passwordInput(page).blur();

  await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
});

test("pressing Enter with an invalid email shows its message and stays on the page", async ({
  page,
}) => {
  await openLoginAfterIntro(page);
  await emailInput(page).fill("frederik");
  await passwordInput(page).fill(NEW_USER.password);

  await passwordInput(page).press("Enter");

  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);
  await expect(emailInput(page)).toBeFocused();
  await expect(page).toHaveURL(/\/login$/);
});
