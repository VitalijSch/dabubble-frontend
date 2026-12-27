import type { Page } from "@playwright/test";

import { LOGGED_IN_USER } from "./loginSteps";
import { waitForReceivedInvitationsLoad } from "./receivedInvitationSteps";
import { mockNotifications, openAppAs } from "./workspaceSteps";

export async function openAppWithLiveConnection(page: Page) {
  const notifications = await mockNotifications(page);
  const firstLoad = waitForReceivedInvitationsLoad(page);
  await openAppAs(page, LOGGED_IN_USER);
  await firstLoad;
  const reloadAfterConnect = waitForReceivedInvitationsLoad(page);
  notifications.open();
  await reloadAfterConnect;
  return notifications;
}
