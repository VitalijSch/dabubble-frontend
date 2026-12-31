import { expect, test } from "./fixtures";
import { LENA_AS_FRIEND } from "./inviteFriendSteps";
import { openAppWithLiveConnection } from "./liveInvitationSteps";
import { GUEST_USER, LOGGED_IN_USER, mockMe, OK } from "./loginSteps";
import { logIn } from "./session";
import {
  directMessageList,
  FRIENDS,
  mockFriends,
  profileMenu,
  waitForFriendsLoad,
} from "./workspaceSteps";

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

test("an open tab shows the new user after someone else logs in", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);
  await expect(profileMenu(page)).toContainText(LOGGED_IN_USER.full_name);

  await mockMe(page, { status: OK, body: GUEST_USER });
  await notifications.endLogin();

  await expect(profileMenu(page)).toContainText(GUEST_USER.full_name);
  await expect(profileMenu(page)).not.toContainText(LOGGED_IN_USER.full_name);
});

test("an open tab gets live updates again after someone else logs in", async ({ page }) => {
  const notifications = await openAppWithLiveConnection(page);
  await mockMe(page, { status: OK, body: GUEST_USER });
  const friendsOfNewUser = waitForFriendsLoad(page);
  await notifications.endLogin();
  await friendsOfNewUser;

  await mockFriends(page, [...FRIENDS, LENA_AS_FRIEND]);

  await expect(directMessageList(page)).toContainText("Lena Fischer");
});
