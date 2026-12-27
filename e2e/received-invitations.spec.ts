import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  INVITATION_FROM_LENA,
  INVITATION_FROM_NOAH,
  invitationList,
  invitationsButton,
  mockReceivedInvitations,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import { expectNoHorizontalScroll, PHONE } from "./viewports";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("the popover shows who invited you, in the order the backend sends", async ({ page }) => {
  await mockReceivedInvitations(page, [INVITATION_FROM_NOAH, INVITATION_FROM_LENA]);

  await openAppAs(page, LOGGED_IN_USER);
  await invitationsButton(page).click();

  await expect(invitationList(page).getByRole("listitem")).toContainText([
    "Noah Weber",
    "Lena Fischer",
  ]);
});

test("an invitation from someone with a long name does not overflow on a phone", async ({
  page,
}) => {
  const longName = "Maximiliane".repeat(6);
  const person = { ...INVITATION_FROM_LENA.person, full_name: longName };
  await page.setViewportSize(PHONE);
  await mockReceivedInvitations(page, [{ ...INVITATION_FROM_LENA, person }]);

  await openAppAs(page, LOGGED_IN_USER);
  await invitationsButton(page).click();

  await expect(invitationList(page)).toContainText(longName);
  await expectNoHorizontalScroll(page);
});
