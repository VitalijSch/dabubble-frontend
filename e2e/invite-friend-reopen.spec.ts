import { expect, test } from "./fixtures";
import {
  CREATED,
  INVITATION_TO_SOFIA,
  inviteButton,
  inviteCloseButton,
  inviteEmailField,
  inviteFriendButton,
  inviteFriendDialog,
  mockInvitation,
  SOFIAS_EMAIL,
  successNote,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await openAppAs(page, LOGGED_IN_USER);
});

test("reopening the dialog after Escape shows an empty field without the last error", async ({
  page,
}) => {
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill("sofia@");
  await inviteButton(page).click();
  await expect(inviteEmailField(page)).toHaveAccessibleDescription(EMAIL_INVALID);
  await page.keyboard.press("Escape");

  await inviteFriendButton(page).click();

  await expect(inviteEmailField(page)).toHaveValue("");
  await expect(inviteEmailField(page)).toHaveAccessibleDescription("");
  await expect(inviteEmailField(page)).toBeFocused();
});

test("reopening the dialog after closing it hides the note about the last invitation", async ({
  page,
}) => {
  await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);
  await inviteButton(page).click();
  await expect(successNote(page)).toBeVisible();
  await inviteCloseButton(page).click();

  await inviteFriendButton(page).click();

  await expect(inviteFriendDialog(page)).toBeVisible();
  await expect(successNote(page)).toHaveCount(0);
});
