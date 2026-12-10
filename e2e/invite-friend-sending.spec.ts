import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import {
  inviteButton,
  inviteEmailField,
  inviteFriendButton,
  inviteFriendDialog,
  mockInvitation,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { heldAnswer } from "./signUpSteps";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const CREATED = 201;
const SOFIAS_EMAIL = "sofia@beispiel.de";
const INVITATION_TO_SOFIA = {
  id: 7,
  person: { id: 9, full_name: "Sofia Müller", avatar: null, default_avatar: "avatar_1" },
  accepted_at: null,
};

const sentNote = (page: Page) => inviteFriendDialog(page).getByRole("status");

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

  await expect(sentNote(page)).toBeVisible();
  expect(invitations).toEqual([{ email: SOFIAS_EMAIL }]);
});

test("a sent invitation is confirmed with the friend's name and empties the field", async ({
  page,
}) => {
  await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);

  await inviteEmailField(page).press("Enter");

  await expect(sentNote(page)).toHaveText("Einladung an Sofia Müller gesendet.");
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
