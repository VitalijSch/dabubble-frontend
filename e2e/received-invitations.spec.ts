import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  INVITATION_FROM_LENA,
  INVITATION_FROM_NOAH,
  invitationList,
  invitationsToggle,
  mockReceivedInvitations,
  mockReceivedInvitationsFailure,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import { expectNoHorizontalScroll, PHONE } from "./viewports";
import {
  directMessageList,
  directMessagesToggle,
  FRIENDS,
  mockFriends,
  openAppAs,
  workspaceMenu,
} from "./workspaceSteps";

const NOT_FOUND = 404;
const INVITATIONS_NOT_LOADED = "Deine Einladungen konnten gerade nicht geladen werden.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("the menu shows who invited you, in the order the backend sends", async ({ page }) => {
  await mockReceivedInvitations(page, [INVITATION_FROM_NOAH, INVITATION_FROM_LENA]);

  await openAppAs(page, LOGGED_IN_USER);

  await expect(invitationsToggle(page)).toHaveText("Einladungen (2)");
  await expect(invitationList(page).getByRole("listitem")).toContainText([
    "Noah Weber",
    "Lena Fischer",
  ]);
});

test("the invitations sit above the direct messages", async ({ page }) => {
  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);

  await openAppAs(page, LOGGED_IN_USER);

  const invitations = await boxOf(invitationList(page));
  const directMessages = await boxOf(directMessagesToggle(page));
  expect(invitations.y + invitations.height).toBeLessThan(directMessages.y);
});

test("the menu shows no invitations section when nobody invited you", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await expect(directMessageList(page)).toBeVisible();
  await expect(invitationsToggle(page)).toBeHidden();
});

test("the menu says so when the invitations cannot be loaded", async ({ page }) => {
  await mockReceivedInvitationsFailure(page, NOT_FOUND);

  await openAppAs(page, LOGGED_IN_USER);

  await expect(workspaceMenu(page).getByRole("alert")).toContainText(INVITATIONS_NOT_LOADED);
});

test("an invitation from someone with a long name does not overflow on a phone", async ({
  page,
}) => {
  const longName = "Maximiliane".repeat(6);
  const person = { ...INVITATION_FROM_LENA.person, full_name: longName };
  await page.setViewportSize(PHONE);
  await mockReceivedInvitations(page, [{ ...INVITATION_FROM_LENA, person }]);

  await openAppAs(page, LOGGED_IN_USER);

  await expect(invitationList(page)).toContainText(longName);
  await expectNoHorizontalScroll(page);
});
