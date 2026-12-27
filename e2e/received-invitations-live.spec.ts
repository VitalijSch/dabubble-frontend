import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { LENA_AS_FRIEND } from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  INVITATION_FROM_LENA,
  invitationList,
  invitationsToggle,
  mockReceivedInvitations,
  waitForReceivedInvitationsLoad,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import {
  directMessageList,
  FRIENDS,
  mockFriends,
  mockNotifications,
  openAppAs,
} from "./workspaceSteps";

const INVITATION_ID = INVITATION_FROM_LENA.id;

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("a new invitation shows up as soon as the backend says so", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);
  await expect(invitationsToggle(page)).toBeHidden();

  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
  await notifications.send({ type: "friend_invitation.sent", invitation_id: INVITATION_ID });

  await expect(invitationList(page)).toContainText("Lena Fischer");
});

test("a withdrawn invitation disappears as soon as the backend says so", async ({ page }) => {
  const notifications = await openAppInvitedByLena(page);

  await mockReceivedInvitations(page, []);
  await notifications.send({ type: "friend_invitation.removed", invitation_id: INVITATION_ID });

  await expect(invitationsToggle(page)).toBeHidden();
});

test("an invitation accepted in another tab turns into a friend", async ({ page }) => {
  const notifications = await openAppInvitedByLena(page);

  await mockReceivedInvitations(page, []);
  await mockFriends(page, [...FRIENDS, LENA_AS_FRIEND]);
  await notifications.send({ type: "friend_invitation.accepted", invitation_id: INVITATION_ID });

  await expect(invitationsToggle(page)).toBeHidden();
  await expect(directMessageList(page)).toContainText("Lena Fischer");
});

test("an invitation sent while the live connection was down shows up afterwards", async ({
  page,
}) => {
  const notifications = await openAppWithLiveConnection(page);

  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
  await notifications.dropConnection();

  await expect(invitationList(page)).toContainText("Lena Fischer");
});

async function openAppInvitedByLena(page: Page) {
  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
  const notifications = await openAppWithLiveConnection(page);
  await expect(invitationList(page)).toContainText("Lena Fischer");
  return notifications;
}

async function openAppWithLiveConnection(page: Page) {
  const notifications = await mockNotifications(page);
  const firstLoad = waitForReceivedInvitationsLoad(page);
  await openAppAs(page, LOGGED_IN_USER);
  await firstLoad;
  const reloadAfterConnect = waitForReceivedInvitationsLoad(page);
  notifications.open();
  await reloadAfterConnect;
  return notifications;
}
