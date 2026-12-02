import { expect, test } from "@playwright/test";

import {
  emailInput,
  fillSignUp,
  mockSignUpCheck,
  NO_CONTENT,
  nameInput,
  PASSWORD_TOO_SHORT,
  passwordInput,
  privacyBox,
  privacyCheckbox,
  nextStepButton,
} from "./signUpSteps";

const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";

test.describe("Weiter on an incomplete form", () => {
  test("is enabled and says what's missing, without asking the backend", async ({ page }) => {
    const requests = await mockSignUpCheck(page, { status: NO_CONTENT });
    await page.goto("/sign-up");
    await expect(nextStepButton(page)).toBeEnabled();

    await nextStepButton(page).click();

    await expect(nameInput(page)).toHaveAccessibleDescription(
      "Bitte gib deinen Namen und Nachnamen ein.",
    );
    await expect(nameInput(page)).toHaveAttribute("aria-invalid", "true");
    await expect(nameInput(page)).toBeFocused();
    await expect(emailInput(page)).toHaveAccessibleDescription(
      "Bitte gib deine E-Mail-Adresse ein.",
    );
    await expect(passwordInput(page)).toHaveAccessibleDescription("Bitte gib ein Passwort ein.");
    await expect(privacyCheckbox(page)).toHaveAccessibleDescription(
      "Bitte stimme der Datenschutzerklärung zu.",
    );
    await expect(privacyCheckbox(page)).toHaveAttribute("aria-invalid", "true");
    expect(requests).toHaveLength(0);
  });

  test("a message disappears once its field is filled in", async ({ page }) => {
    await page.goto("/sign-up");
    await nextStepButton(page).click();

    await nameInput(page).pressSequentially("Frederik Beck");
    await privacyBox(page).click();

    await expect(nameInput(page)).not.toHaveAttribute("aria-invalid");
    await expect(privacyCheckbox(page)).not.toHaveAttribute("aria-invalid");
    await expect(passwordInput(page)).toHaveAttribute("aria-invalid", "true");
  });

  test("points to the privacy box when it's the only thing missing", async ({ page }) => {
    const requests = await mockSignUpCheck(page, { status: NO_CONTENT });
    await page.goto("/sign-up");
    await fillSignUp(page);
    await privacyBox(page).click();

    await nextStepButton(page).click();

    await expect(privacyCheckbox(page)).toBeFocused();
    await expect(privacyCheckbox(page)).toHaveAccessibleDescription(
      "Bitte stimme der Datenschutzerklärung zu.",
    );
    await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
    expect(requests).toHaveLength(0);
  });
});

test.describe("checks while filling in", () => {
  test("an email is checked when leaving the field, not while typing it", async ({ page }) => {
    await page.goto("/sign-up");

    await emailInput(page).pressSequentially("frederik");
    await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");

    await emailInput(page).blur();
    await expect(emailInput(page)).toHaveAttribute("aria-invalid", "true");
    await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);

    await emailInput(page).pressSequentially("@beispiel.de");
    await expect(emailInput(page)).toBeFocused();
    await expect(emailInput(page)).not.toHaveAttribute("aria-invalid");
  });

  test("leaving a field empty shows no message", async ({ page }) => {
    await page.goto("/sign-up");
    await nameInput(page).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    for (const input of [nameInput(page), emailInput(page), passwordInput(page)]) {
      await expect(input).not.toHaveAttribute("aria-invalid");
    }
    await expect(passwordInput(page)).toHaveAccessibleDescription("");
  });

  test("a password is checked when leaving the field, not while typing it", async ({ page }) => {
    await page.goto("/sign-up");

    await expect(passwordInput(page)).toHaveAccessibleDescription("");
    await passwordInput(page).pressSequentially("kurz");
    await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
    await expect(passwordInput(page)).toHaveAccessibleDescription("");

    await passwordInput(page).blur();
    await expect(passwordInput(page)).toHaveAttribute("aria-invalid", "true");
    await expect(passwordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);

    await passwordInput(page).pressSequentially("1234");
    await expect(passwordInput(page)).toBeFocused();
    await expect(passwordInput(page)).not.toHaveAttribute("aria-invalid");
    await expect(passwordInput(page)).toHaveAccessibleDescription("");
  });

  test("pressing Enter while a rule is broken doesn't ask the backend", async ({ page }) => {
    const requests = await mockSignUpCheck(page, { status: NO_CONTENT });
    await page.goto("/sign-up");
    await fillSignUp(page);

    await emailInput(page).fill("frederik");
    await emailInput(page).press("Enter");

    await expect(emailInput(page)).toHaveAccessibleDescription(EMAIL_INVALID);
    await expect(emailInput(page)).toBeFocused();
    await expect(page).toHaveURL(/\/sign-up$/);
    expect(requests).toHaveLength(0);
  });

  test("Weiter moves the focus to the first field with a message", async ({ page }) => {
    await mockSignUpCheck(page, { status: NO_CONTENT });
    await page.goto("/sign-up");
    await fillSignUp(page);
    await emailInput(page).fill("frederik");
    await passwordInput(page).fill("kurz");

    await nextStepButton(page).click();

    await expect(emailInput(page)).toBeFocused();
    await expect(passwordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);
  });
});
