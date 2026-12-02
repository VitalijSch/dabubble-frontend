import { expect, test } from "@playwright/test";

import {
  changePasswordButton,
  newPasswordInput,
  openUsableResetLink,
  repeatedPasswordInput,
  RESET_LINK,
} from "./resetPasswordSteps";
import { PASSWORD_TOO_SHORT } from "./signUpSteps";

const PASSWORD_MISSING = "Bitte gib ein Passwort ein.";
const REPEATED_PASSWORD_MISSING = "Bitte gib dein neues Passwort noch einmal ein.";
const PASSWORDS_DIFFERENT = "Deine Passwörter stimmen nicht überein.";
const NEW_PASSWORD = "Geheim123!";

test("Passwort ändern on an empty form says what's missing and focuses the new password", async ({
  page,
}) => {
  await openUsableResetLink(page);

  await changePasswordButton(page).click();

  await expect(newPasswordInput(page)).toHaveAccessibleDescription(PASSWORD_MISSING);
  await expect(newPasswordInput(page)).toHaveAttribute("aria-invalid", "true");
  await expect(newPasswordInput(page)).toBeFocused();
  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(REPEATED_PASSWORD_MISSING);
  await expect(page).toHaveURL(RESET_LINK);
});

test("a message disappears once its field is filled in", async ({ page }) => {
  await openUsableResetLink(page);
  await changePasswordButton(page).click();

  await newPasswordInput(page).pressSequentially(NEW_PASSWORD);

  await expect(newPasswordInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(REPEATED_PASSWORD_MISSING);
});

test("after the missing message, the repeated password says it differs until it matches", async ({
  page,
}) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(NEW_PASSWORD);
  await changePasswordButton(page).click();

  await repeatedPasswordInput(page).pressSequentially("Geheim");
  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(PASSWORDS_DIFFERENT);

  await repeatedPasswordInput(page).pressSequentially("123!");
  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");
});

test("the repeated password is checked when leaving the field, not while typing it", async ({
  page,
}) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(NEW_PASSWORD);

  await repeatedPasswordInput(page).pressSequentially("Geheim");
  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");

  await repeatedPasswordInput(page).blur();
  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(PASSWORDS_DIFFERENT);
  await expect(repeatedPasswordInput(page)).toHaveAttribute("aria-invalid", "true");
});

test("fixing the new password to match clears the mismatch on the repeated one", async ({
  page,
}) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(`${NEW_PASSWORD}x`);
  await repeatedPasswordInput(page).fill(NEW_PASSWORD);
  await repeatedPasswordInput(page).blur();
  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(PASSWORDS_DIFFERENT);

  await newPasswordInput(page).press("End");
  await newPasswordInput(page).press("Backspace");

  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");
});

test("a new password under 8 characters is called too short when leaving the field", async ({
  page,
}) => {
  await openUsableResetLink(page);

  await newPasswordInput(page).pressSequentially("Geheim1");
  await expect(newPasswordInput(page)).not.toHaveAttribute("aria-invalid");

  await newPasswordInput(page).blur();
  await expect(newPasswordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);

  await newPasswordInput(page).pressSequentially("2");
  await expect(newPasswordInput(page)).not.toHaveAttribute("aria-invalid");
});

test("pressing Enter with a short new password shows it, focuses it and stays on the page", async ({
  page,
}) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill("kurz");
  await repeatedPasswordInput(page).fill("kurz");

  await repeatedPasswordInput(page).press("Enter");

  await expect(newPasswordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_SHORT);
  await expect(newPasswordInput(page)).toBeFocused();
  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(page).toHaveURL(RESET_LINK);
});

test("pressing Enter with different passwords shows the mismatch and stays on the page", async ({
  page,
}) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(NEW_PASSWORD);
  await repeatedPasswordInput(page).fill("Geheim");

  await newPasswordInput(page).press("Enter");

  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(PASSWORDS_DIFFERENT);
  await expect(repeatedPasswordInput(page)).toBeFocused();
  await expect(page).toHaveURL(RESET_LINK);
});

test("matching passwords are never put into the address bar", async ({ page }) => {
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(NEW_PASSWORD);
  await repeatedPasswordInput(page).fill(NEW_PASSWORD);

  await repeatedPasswordInput(page).press("Enter");

  await expect(newPasswordInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");
  await expect(page).toHaveURL(RESET_LINK);
});
