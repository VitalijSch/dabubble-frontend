import { test as playwrightTest } from "@playwright/test";

import { answerNotificationsQuietly } from "./workspaceSteps";

export { expect } from "@playwright/test";

export const test = playwrightTest.extend<{ quietNotifications: void }>({
  quietNotifications: [
    async ({ context }, runTest) => {
      await answerNotificationsQuietly(context);
      await runTest();
    },
    { auto: true },
  ],
});
