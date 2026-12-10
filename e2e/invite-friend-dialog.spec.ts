import { expect, test } from "./fixtures";
import {
  inviteButton,
  inviteEmailField,
  inviteFriendButton,
  inviteFriendDialog,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await openAppAs(page, LOGGED_IN_USER);
});

test("the invite friend dialog stays hidden until the + is clicked", async ({ page }) => {
  await expect(inviteFriendButton(page)).toBeVisible();

  await expect(inviteFriendDialog(page)).toBeHidden();
});

test("the + next to Direktnachrichten opens the invite friend dialog", async ({ page }) => {
  await inviteFriendButton(page).click();

  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("the invite friend dialog shows the help text, the email field and Einladen", async ({
  page,
}) => {
  await inviteFriendButton(page).click();

  await expect(inviteFriendDialog(page)).toContainText(HELP_TEXT);
  await expect(inviteEmailField(page)).toHaveAttribute("placeholder", "beispielname@email.com");
  await expect(inviteButton(page)).toBeVisible();
});

test("the invite friend dialog puts the focus on the email field", async ({ page }) => {
  await inviteFriendButton(page).click();

  await expect(inviteEmailField(page)).toBeFocused();
});
