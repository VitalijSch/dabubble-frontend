import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { openAppWithLiveConnection } from "./liveInvitationSteps";
import { invitationsButton } from "./receivedInvitationSteps";
import {
  INVITATION_TO_PAUL,
  mockSentInvitations,
  sentHeading,
  sentInvitationList,
} from "./sentInvitationSteps";
import { logIn } from "./session";
import { directMessageList, FRIENDS, mockFriends } from "./workspaceSteps";

const INVITATION_ID = INVITATION_TO_PAUL.id;
const PAUL_AS_FRIEND = { ...INVITATION_TO_PAUL.person, is_online: false, is_you: false };

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("an invitation sent in another tab shows up", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);
  await invitationsButton(page).click();
  await expect(sentHeading(page)).toHaveCount(0);

  await mockSentInvitations(page, [INVITATION_TO_PAUL]);
  await notifications.send({ type: "friend_invitation.sent", invitation_id: INVITATION_ID });

  await expect(sentInvitationList(page)).toContainText("Paul Brandt");
});

test("an accepted invitation turns into a friend", async ({ page }) => {
  const notifications = await openInvitationsAfterInvitingPaul(page);

  await mockSentInvitations(page, []);
  await mockFriends(page, [...FRIENDS, PAUL_AS_FRIEND]);
  await notifications.send({ type: "friend_invitation.accepted", invitation_id: INVITATION_ID });

  await expect(sentHeading(page)).toHaveCount(0);
  await expect(directMessageList(page)).toContainText("Paul Brandt");
});

test("a declined invitation disappears without a message", async ({ page }) => {
  const notifications = await openInvitationsAfterInvitingPaul(page);

  await mockSentInvitations(page, []);
  await notifications.send({ type: "friend_invitation.removed", invitation_id: INVITATION_ID });

  await expect(sentHeading(page)).toHaveCount(0);
  await expect(page.getByText("Paul Brandt")).toHaveCount(0);
});

test("an answer given while the live connection was down shows afterwards", async ({ page }) => {
  const notifications = await openInvitationsAfterInvitingPaul(page);

  await mockSentInvitations(page, []);
  await notifications.dropConnection();

  await expect(sentHeading(page)).toHaveCount(0);
});

async function openInvitationsAfterInvitingPaul(page: Page) {
  await mockSentInvitations(page, [INVITATION_TO_PAUL]);
  const notifications = await openAppWithLiveConnection(page);
  await invitationsButton(page).click();
  await expect(sentInvitationList(page)).toContainText("Paul Brandt");
  return notifications;
}
