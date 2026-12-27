import { boxOf, settledBoxOf } from "./boxes";
import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  INVITATION_FROM_LENA,
  INVITATION_FROM_NOAH,
  invitationsButton,
  invitationsPopover,
  mockReceivedInvitations,
  mockReceivedInvitationsFailure,
  waitForReceivedInvitationsLoad,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const NOT_FOUND = 404;
const INVITATIONS_NOT_LOADED = "Deine Einladungen konnten gerade nicht geladen werden.";
const SPOT_BESIDE_THE_POPOVER = { x: 100, y: 600 };
const GAP_BELOW_ICON = 30;
const GAP_TO_PAGE_EDGE = 16;

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
});

test("the icon shows how many people invited you", async ({ page }) => {
  await mockReceivedInvitations(page, [INVITATION_FROM_NOAH, INVITATION_FROM_LENA]);

  await openAppAs(page, LOGGED_IN_USER);

  await expect(invitationsButton(page)).toHaveText("2");
  await expect(invitationsButton(page)).toHaveAccessibleName("Einladungen (2)");
});

test("the icon shows no number when nobody invited you", async ({ page }) => {
  const invitationsLoad = waitForReceivedInvitationsLoad(page);

  await openAppAs(page, LOGGED_IN_USER);

  await invitationsLoad;
  await expect(invitationsButton(page)).toHaveText("");
});

test("the icon and the popover say so when the invitations cannot be loaded", async ({ page }) => {
  await mockReceivedInvitationsFailure(page, NOT_FOUND);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(invitationsButton(page)).toHaveText("!");

  await invitationsButton(page).click();

  await expect(invitationsPopover(page).getByRole("alert")).toContainText(INVITATIONS_NOT_LOADED);
});

test("clicking the icon in the header opens the invitations", async ({ page }) => {
  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(invitationsPopover(page)).toBeHidden();

  await invitationsButton(page).click();

  await expect(invitationsPopover(page)).toContainText("Lena Fischer");
});

test("the popover says so when nobody invited you", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);

  await invitationsButton(page).click();

  await expect(invitationsPopover(page)).toContainText("Du hast keine offenen Einladungen.");
});

test("Escape closes the popover and gives the focus back to the icon", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);
  await invitationsButton(page).click();

  await page.keyboard.press("Escape");

  await expect(invitationsPopover(page)).toBeHidden();
  await expect(invitationsButton(page)).toBeFocused();
});

test("clicking beside the popover closes it", async ({ page }) => {
  await openAppAs(page, LOGGED_IN_USER);
  await invitationsButton(page).click();

  await page.mouse.click(SPOT_BESIDE_THE_POPOVER.x, SPOT_BESIDE_THE_POPOVER.y);

  await expect(invitationsPopover(page)).toBeHidden();
});

test("the popover opens right below the icon", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await openAppAs(page, LOGGED_IN_USER);
  const icon = await boxOf(invitationsButton(page));

  await invitationsButton(page).click();

  const popover = await settledBoxOf(invitationsPopover(page));
  expect(popover.y).toBe(icon.y + icon.height + GAP_BELOW_ICON);
  expect(popover.x + popover.width).toBeCloseTo(icon.x + icon.width);
});

test("the popover fits on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openAppAs(page, LOGGED_IN_USER);

  await invitationsButton(page).click();

  const popover = await settledBoxOf(invitationsPopover(page));
  expect(popover.x).toBe(GAP_TO_PAGE_EDGE);
  expect(popover.width).toBe(PHONE.width - 2 * GAP_TO_PAGE_EDGE);
  await expectNoHorizontalScroll(page);
});
