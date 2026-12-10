import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import {
  inviteButton,
  inviteEmailField,
  inviteFriendButton,
  inviteFriendDialog,
  loseInvitation,
  mockInvitation,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { BAD_REQUEST, heldAnswer, TOO_MANY_REQUESTS } from "./signUpSteps";
import { directMessageList, FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const CREATED = 201;
const THEIR_INVITATION_ACCEPTED = 200;
const SOFIAS_EMAIL = "sofia@beispiel.de";
const INVITATION_TO_SOFIA = {
  id: 7,
  person: { id: 9, full_name: "Sofia Müller", avatar: null, default_avatar: "avatar_1" },
  accepted_at: null,
};

const LENA_AS_FRIEND = {
  id: 11,
  full_name: "Lena Fischer",
  avatar: null,
  default_avatar: "avatar_2",
  is_online: false,
  is_you: false,
};
const LENAS_INVITATION_ACCEPTED = {
  id: 8,
  person: { id: 11, full_name: "Lena Fischer", avatar: null, default_avatar: "avatar_2" },
  accepted_at: "2026-12-10T09:00:00Z",
};

const NO_ACCOUNT = "Wir haben kein Konto mit dieser E-Mail-Adresse gefunden.";
const TOO_MANY_INVITATIONS = "Zu viele Anfragen. Bitte versuche es später noch einmal.";
const INVITATION_NOT_SENT =
  "Die Einladung konnte leider nicht gesendet werden. Bitte versuche es in einem Moment noch einmal.";

const successNote = (page: Page) => inviteFriendDialog(page).getByRole("status");

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await openAppAs(page, LOGGED_IN_USER);
});

test("Einladen sends the friend's email to the backend", async ({ page }) => {
  const invitations = await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();

  await expect(successNote(page)).toBeVisible();
  expect(invitations).toEqual([{ email: SOFIAS_EMAIL }]);
});

test("a sent invitation is confirmed with the friend's name and empties the field", async ({
  page,
}) => {
  await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteEmailField(page).press("Enter");

  await expect(successNote(page)).toHaveText("Einladung an Sofia Müller gesendet.");
  await expect(inviteEmailField(page)).toHaveValue("");
  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("Einladen stays disabled while the invitation is on its way", async ({ page }) => {
  const answer = heldAnswer();
  const invitations = await mockInvitation(page, {
    status: CREATED,
    body: INVITATION_TO_SOFIA,
    holdUntil: answer.released,
  });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();
  await expect(inviteButton(page)).toBeDisabled();
  await inviteEmailField(page).press("Enter");
  answer.release();

  await expect(inviteButton(page)).toBeEnabled();
  expect(invitations).toHaveLength(1);
});

test("inviting someone who already invited you says you are now friends", async ({ page }) => {
  await mockInvitation(page, { status: THEIR_INVITATION_ACCEPTED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();

  await expect(successNote(page)).toHaveText(
    "Sofia Müller hatte dich schon eingeladen. Ihr seid jetzt befreundet.",
  );
  await expect(inviteEmailField(page)).toHaveValue("");
});

test("the new friend shows up in the direct message list right after becoming friends", async ({
  page,
}) => {
  await mockInvitation(page, {
    status: THEIR_INVITATION_ACCEPTED,
    body: LENAS_INVITATION_ACCEPTED,
  });
  await inviteFriendButton(page).click();
  await expect(directMessageList(page)).not.toContainText("Lena Fischer");
  await mockFriends(page, [...FRIENDS, LENA_AS_FRIEND]);
  await inviteEmailField(page).fill("lena@beispiel.de");

  await inviteButton(page).click();

  await expect(directMessageList(page)).toContainText("Lena Fischer");
});

test("an email the backend refuses is explained under the field and stays there to fix", async ({
  page,
}) => {
  await mockInvitation(page, { status: BAD_REQUEST, body: { email: [NO_ACCOUNT] } });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();

  await expect(inviteEmailField(page)).toHaveAccessibleDescription(NO_ACCOUNT);
  await expect(inviteEmailField(page)).toBeFocused();
  await expect(inviteEmailField(page)).toHaveValue(SOFIAS_EMAIL);
  await expect(successNote(page)).toHaveCount(0);
});

test("too many invitations show the backend's message under the field", async ({ page }) => {
  await mockInvitation(page, { status: TOO_MANY_REQUESTS, body: { detail: TOO_MANY_INVITATIONS } });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();

  await expect(inviteEmailField(page)).toHaveAccessibleDescription(TOO_MANY_INVITATIONS);
  await expect(inviteEmailField(page)).toHaveValue(SOFIAS_EMAIL);
});

test("a lost connection says the invitation was not sent", async ({ page }) => {
  await loseInvitation(page);
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteButton(page).click();

  await expect(inviteEmailField(page)).toHaveAccessibleDescription(INVITATION_NOT_SENT);
  await expect(inviteButton(page)).toBeEnabled();
});

test("editing the email removes the backend's message about it", async ({ page }) => {
  await mockInvitation(page, { status: BAD_REQUEST, body: { email: [NO_ACCOUNT] } });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);
  await inviteButton(page).click();
  await expect(inviteEmailField(page)).toHaveAccessibleDescription(NO_ACCOUNT);

  await inviteEmailField(page).fill("lena@beispiel.de");

  await expect(inviteEmailField(page)).toHaveAccessibleDescription("");
});

test("typing the next email hides the note about the last invitation", async ({ page }) => {
  await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);
  await inviteButton(page).click();
  await expect(successNote(page)).toBeVisible();

  await inviteEmailField(page).pressSequentially("l");

  await expect(successNote(page)).toHaveCount(0);
});
