import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { inviteFriendButton, inviteFriendRow } from "./inviteFriendSteps";
import { GUEST_USER, LOGGED_IN_USER, mockMe, OK } from "./loginSteps";
import { logIn } from "./session";
import { heldAnswer } from "./signUpSteps";
import { directMessageList, FRIENDS, mockFriends, openAppAs, profileMenu } from "./workspaceSteps";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("a guest sees their friends but no way to invite one", async ({ page }) => {
  await openAppAs(page, GUEST_USER);

  await expect(profileMenu(page)).toContainText(GUEST_USER.full_name);
  await expect(directMessageList(page)).toBeVisible();
  await expectNoWayToInvite(page);
});

test("the invite buttons wait until the account is known to be no guest", async ({ page }) => {
  const account = heldAnswer();
  await mockMe(page, { status: OK, body: LOGGED_IN_USER, holdUntil: account.released });
  await page.goto("/");
  await expect(directMessageList(page)).toBeVisible();
  await expectNoWayToInvite(page);

  account.release();

  await expect(inviteFriendButton(page)).toBeVisible();
  await expect(inviteFriendRow(page)).toBeVisible();
});

async function expectNoWayToInvite(page: Page) {
  await expect(inviteFriendButton(page)).toHaveCount(0);
  await expect(inviteFriendRow(page)).toHaveCount(0);
}
