import { expect, test } from "@playwright/test";

import { ACCEPTED, mockPasswordReset, sendEmailButton } from "./forgotPasswordSteps";
import { emailInput, NEW_USER } from "./signUpSteps";

const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";
const EMAIL_MISSING = "Bitte gib deine E-Mail-Adresse ein.";

test("E-Mail senden on an empty field asks for the email and focuses it", async ({ page }) => {
  await page.goto("/forgot-password");

  await sendEmailButton(page).click();

  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_MISSING);
  await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(emailInput(page)).toBeFocused();
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("after the missing-email message, the field explains the format until the email is valid", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await sendEmailButton(page).click();

  await emailInput(page).pressSequentially("frederik");
  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);

  await emailInput(page).pressSequentially("@beispiel.de");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
});

test("the email is checked when leaving the field, not while typing it", async ({ page }) => {
  await page.goto("/forgot-password");

  await emailInput(page).pressSequentially("frederik");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");

  await emailInput(page).blur();
  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);

  await emailInput(page).pressSequentially("@beispiel.de");
  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
});

test("pressing Enter with an invalid email shows its message and stays on the page", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await emailInput(page).fill("frederik");

  await emailInput(page).press("Enter");

  await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);
  await expect(emailInput(page)).toBeFocused();
  await expect(page).toHaveURL(/\/forgot-password$/);
});

test("a valid email is never put into the address bar", async ({ page }) => {
  await mockPasswordReset(page, { status: ACCEPTED });
  await page.goto("/forgot-password");
  await emailInput(page).fill(NEW_USER.email);

  await emailInput(page).press("Enter");

  await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(page).toHaveURL(/\/forgot-password$/);
});
