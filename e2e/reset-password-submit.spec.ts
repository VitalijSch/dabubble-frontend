import { expect, test } from "@playwright/test";

import {
  changePasswordButton,
  fillNewPassword,
  LINK,
  linkInvalidHeading,
  mockNewPassword,
  newPasswordInput,
  openUsableResetLink,
  repeatedPasswordInput,
  RESET_LINK,
} from "./resetPasswordSteps";
import { BAD_REQUEST, heldAnswer, NO_CONTENT, TOO_MANY_REQUESTS } from "./signUpSteps";

const NEW_PASSWORD = "Geheim123!";
const SERVER_ERROR = 500;
const PASSWORD_TOO_COMMON = "Dieses Passwort ist zu üblich.";
const TOO_MANY_REQUESTS_MESSAGE = "Zu viele Anfragen. Bitte versuche es später noch einmal.";
const NEW_PASSWORD_NOT_SET =
  "Dein Passwort konnte leider nicht geändert werden. Bitte versuche es in einem Moment noch einmal.";

test("Passwort ändern sends the link with the new password, then opens the login page", async ({
  page,
}) => {
  const requests = await mockNewPassword(page, { status: NO_CONTENT });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(page).toHaveURL(/\/login$/);
  expect(requests).toEqual([{ ...LINK, new_password: NEW_PASSWORD }]);
});

test("passwords that do not match are not sent to the backend", async ({ page }) => {
  const requests = await mockNewPassword(page, { status: NO_CONTENT });
  await openUsableResetLink(page);
  await newPasswordInput(page).fill(NEW_PASSWORD);
  await repeatedPasswordInput(page).fill("Geheim");

  await changePasswordButton(page).click();

  await expect(repeatedPasswordInput(page)).toHaveAttribute("aria-invalid", "true");
  expect(requests).toEqual([]);
});

test("Passwort ändern is disabled while the backend answers, so it is sent only once", async ({
  page,
}) => {
  const answer = heldAnswer();
  const requests = await mockNewPassword(page, {
    status: NO_CONTENT,
    holdUntil: answer.released,
  });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();
  await expect(changePasswordButton(page)).toBeDisabled();
  await repeatedPasswordInput(page).press("Enter");
  answer.release();

  await expect(page).toHaveURL(/\/login$/);
  expect(requests).toHaveLength(1);
});

test("a new password the backend finds too weak is shown on that field", async ({ page }) => {
  await mockNewPassword(page, {
    status: BAD_REQUEST,
    body: { new_password: [PASSWORD_TOO_COMMON] },
  });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(newPasswordInput(page)).toHaveAccessibleDescription(PASSWORD_TOO_COMMON);
  await expect(newPasswordInput(page)).toBeFocused();
  await expect(page).toHaveURL(RESET_LINK);
});

test("a link that stopped working while typing offers to request a new one", async ({ page }) => {
  await mockNewPassword(page, { status: BAD_REQUEST, body: { detail: "Link ungültig." } });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(linkInvalidHeading(page)).toBeVisible();
  await expect(newPasswordInput(page)).toHaveCount(0);
});

test("shows the backend's message when there were too many requests", async ({ page }) => {
  await mockNewPassword(page, {
    status: TOO_MANY_REQUESTS,
    body: { detail: TOO_MANY_REQUESTS_MESSAGE },
  });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(TOO_MANY_REQUESTS_MESSAGE);
  await expect(page).toHaveURL(RESET_LINK);
});

test("when the backend fails, the form keeps the passwords and says so until edited", async ({
  page,
}) => {
  await mockNewPassword(page, { status: SERVER_ERROR });
  await openUsableResetLink(page);
  await fillNewPassword(page, NEW_PASSWORD);

  await changePasswordButton(page).click();

  await expect(repeatedPasswordInput(page)).toHaveAccessibleDescription(NEW_PASSWORD_NOT_SET);
  await expect(repeatedPasswordInput(page)).toBeFocused();
  await expect(newPasswordInput(page)).toHaveValue(NEW_PASSWORD);
  await expect(repeatedPasswordInput(page)).toHaveValue(NEW_PASSWORD);

  await repeatedPasswordInput(page).press("End");
  await repeatedPasswordInput(page).press("Backspace");
  await repeatedPasswordInput(page).pressSequentially("!");

  await expect(repeatedPasswordInput(page)).not.toHaveAttribute("aria-invalid");
});
