import { test as playwrightTest } from "@playwright/test";

import { mockReceivedInvitations } from "./receivedInvitationSteps";
import { mockSentInvitations } from "./sentInvitationSteps";
import { answerNotificationsQuietly } from "./workspaceSteps";

export { expect } from "@playwright/test";

export const test = playwrightTest.extend<{ quietNotifications: void; noInvitations: void }>({
  quietNotifications: [
    async ({ context }, runTest) => {
      await answerNotificationsQuietly(context);
      await runTest();
    },
    { auto: true },
  ],
  noInvitations: [
    async ({ context }, runTest) => {
      await mockReceivedInvitations(context, []);
      await mockSentInvitations(context, []);
      await runTest();
    },
    { auto: true },
  ],
});
