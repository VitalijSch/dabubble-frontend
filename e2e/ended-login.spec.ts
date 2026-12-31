import { expect, test } from "./fixtures";
import { openAppWithLiveConnection } from "./liveInvitationSteps";
import { mockMe } from "./loginSteps";
import { logIn } from "./session";
import { FRIENDS, mockFriends } from "./workspaceSteps";

const NOT_LOGGED_IN = 403;

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("an open tab goes to the login page as soon as the backend ends its login", async ({
  page,
}) => {
  const notifications = await openAppWithLiveConnection(page);

  await mockMe(page, { status: NOT_LOGGED_IN });
  await notifications.endLogin();

  await expect(page).toHaveURL(/\/login$/);
});
