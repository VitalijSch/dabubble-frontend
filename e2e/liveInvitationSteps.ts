import type { Page } from "@playwright/test";

import { LOGGED_IN_USER } from "./loginSteps";
import { waitForReceivedInvitationsLoad } from "./receivedInvitationSteps";
import { waitForSentInvitationsLoad } from "./sentInvitationSteps";
import { mockNotifications, openAppAs } from "./workspaceSteps";

export async function openAppWithLiveConnection(page: Page) {
  const notifications = await mockNotifications(page);
  const firstLoad = waitForBothInvitationLoads(page);
  await openAppAs(page, LOGGED_IN_USER);
  await firstLoad;
  const reloadAfterConnect = waitForBothInvitationLoads(page);
  notifications.open();
  await reloadAfterConnect;
  return notifications;
}

function waitForBothInvitationLoads(page: Page) {
  return Promise.all([waitForReceivedInvitationsLoad(page), waitForSentInvitationsLoad(page)]);
}
