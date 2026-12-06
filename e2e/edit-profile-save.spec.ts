import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { LOGGED_IN_USER, OK } from "./loginSteps";
import { logIn } from "./session";
import { ACCEPTED } from "./forgotPasswordSteps";
import { BAD_REQUEST, heldAnswer, TOO_MANY_REQUESTS } from "./signUpSteps";
import {
  directMessageList,
  editCard,
  emailField,
  expectBackOnProfileCard,
  mockEmailChange,
  mockFriends,
  mockProfileChange,
  nameField,
  openEditCard,
  passwordField,
  profileCard,
  profileMenu,
  saveButton,
  YOU_IN_FRIENDS,
} from "./workspaceSteps";

const NEW_NAME = "Noah Braun";
const NEW_EMAIL = "noah.braun@beispiel.de";
const CURRENT_PASSWORD = "Geheim123!";
const RENAMED_USER = { ...LOGGED_IN_USER, full_name: NEW_NAME };
const WRONG_PASSWORD = "Das Passwort ist falsch.";
const LINK_SENT = `Wir haben dir einen Link an ${NEW_EMAIL} geschickt.`;

test.beforeEach(async ({ context, baseURL }) => {
  await logIn(context, baseURL);
});

test("Speichern saves the new name and shows it on the profile card and in the header", async ({
  page,
}) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: RENAMED_USER });

  await nameField(page).fill(` ${NEW_NAME} `);
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([{ full_name: NEW_NAME }]);
  await expect(profileCard(page).getByText(NEW_NAME)).toBeVisible();
  await expect(profileMenu(page).getByText(NEW_NAME)).toBeVisible();
});

test("your entry in the direct message list shows the new name right after saving", async ({
  page,
}) => {
  await mockFriends(page, [YOU_IN_FRIENDS]);
  await openEditCard(page);
  await expect(yourEntry(page)).toHaveText(`${LOGGED_IN_USER.full_name} (Du)`);
  await mockFriends(page, [{ ...YOU_IN_FRIENDS, full_name: NEW_NAME }]);
  await mockProfileChange(page, { status: OK, body: RENAMED_USER });

  await nameField(page).fill(NEW_NAME);
  await saveButton(page).click();

  await expect(yourEntry(page)).toHaveText(`${NEW_NAME} (Du)`);
});

test("Enter in a field saves like Speichern", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: RENAMED_USER });

  await nameField(page).fill(NEW_NAME);
  await nameField(page).press("Enter");

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([{ full_name: NEW_NAME }]);
});

test("Speichern without changes goes back without asking the backend", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: RENAMED_USER });

  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(changes).toEqual([]);
});

test("Speichern waits for the backend and cannot be clicked twice", async ({ page }) => {
  const answer = heldAnswer();
  await openEditCard(page);
  await mockProfileChange(page, { status: OK, body: RENAMED_USER, holdUntil: answer.released });

  await nameField(page).fill(NEW_NAME);
  await saveButton(page).click();

  await expect(saveButton(page)).toBeDisabled();
  answer.release();
  await expectBackOnProfileCard(page);
});

test("an empty name is not sent and the name field says why", async ({ page }) => {
  await openEditCard(page);
  const changes = await mockProfileChange(page, { status: OK, body: RENAMED_USER });

  await nameField(page).fill("  ");
  await saveButton(page).click();

  await expect(nameField(page)).toHaveAccessibleDescription("Bitte gib deinen Namen ein.");
  await expect(nameField(page)).toHaveAttribute("aria-invalid", "true");
  expect(changes).toEqual([]);
});

test("the message under a field goes away once that field is edited", async ({ page }) => {
  await openEditCard(page);
  await nameField(page).fill("");
  await saveButton(page).click();
  await expect(nameField(page)).toHaveAccessibleDescription(/.+/);

  await nameField(page).fill(NEW_NAME);

  await expect(nameField(page)).not.toHaveAttribute("aria-invalid");
});

test("the current password is asked for only while the email differs", async ({ page }) => {
  await openEditCard(page);
  await expect(passwordField(page)).toHaveCount(0);

  await emailField(page).fill(NEW_EMAIL);
  await expect(passwordField(page)).toBeVisible();
  await expect(passwordField(page)).toHaveAttribute("type", "password");
  await expect(passwordField(page)).toHaveAttribute("autocomplete", "current-password");

  await emailField(page).fill(LOGGED_IN_USER.email);
  await expect(passwordField(page)).toHaveCount(0);
});

test("a new email is sent with the current password and waits for the link", async ({ page }) => {
  const requests = await mockEmailChange(page, { status: ACCEPTED });
  await openEditCard(page);

  await emailField(page).fill(NEW_EMAIL);
  await passwordField(page).fill(CURRENT_PASSWORD);
  await saveButton(page).click();

  await expectBackOnProfileCard(page);
  expect(requests).toEqual([{ email: NEW_EMAIL, password: CURRENT_PASSWORD }]);
  await expect(profileCard(page).getByText(LOGGED_IN_USER.email)).toBeVisible();
  await expect(profileCard(page).getByRole("status").filter({ hasText: LINK_SENT })).toBeVisible();
});

test("a new email without the current password is not sent", async ({ page }) => {
  const requests = await mockEmailChange(page, { status: ACCEPTED });
  await openEditCard(page);

  await emailField(page).fill(NEW_EMAIL);
  await saveButton(page).click();

  await expect(passwordField(page)).toHaveAccessibleDescription(/aktuelles Passwort/);
  expect(requests).toEqual([]);
});

test("the backend's message about a wrong password shows under the password field", async ({
  page,
}) => {
  await mockEmailChange(page, { status: BAD_REQUEST, body: { password: [WRONG_PASSWORD] } });
  await openEditCard(page);

  await emailField(page).fill(NEW_EMAIL);
  await passwordField(page).fill("falsch");
  await saveButton(page).click();

  await expect(passwordField(page)).toHaveAccessibleDescription(WRONG_PASSWORD);
  await expect(editCard(page)).toBeVisible();
});

test("the backend's message about too many requests shows above the buttons", async ({ page }) => {
  const tooMany = "Zu viele Anfragen. Bitte versuche es später noch einmal.";
  await mockEmailChange(page, { status: TOO_MANY_REQUESTS, body: { detail: tooMany } });
  await openEditCard(page);

  await emailField(page).fill(NEW_EMAIL);
  await passwordField(page).fill(CURRENT_PASSWORD);
  await saveButton(page).click();

  await expect(editCard(page).getByRole("alert")).toHaveText(tooMany);
});

test("messages are gone when the edit card opens again", async ({ page }) => {
  await openEditCard(page);
  await nameField(page).fill("");
  await saveButton(page).click();
  await expect(nameField(page)).toHaveAttribute("aria-invalid", "true");

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bearbeiten" }).click();

  await expect(nameField(page)).not.toHaveAttribute("aria-invalid");
  await expect(nameField(page)).toHaveValue(LOGGED_IN_USER.full_name);
});

function yourEntry(page: Page) {
  return directMessageList(page).getByRole("button", { name: "(Du)" });
}
