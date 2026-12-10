import { boxOf } from "./boxes";
import { expect, test } from "./fixtures";
import {
  inviteButton,
  inviteCloseButton,
  inviteEmailField,
  inviteFriendButton,
  inviteFriendDialog,
  inviteFriendRow,
  mockInvitation,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { logIn } from "./session";
import { DESKTOP, expectNoHorizontalScroll, PHONE } from "./viewports";
import { directMessageList, FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const SPOT_BESIDE_THE_DIALOG = { x: 100, y: 500 };
const DIALOG_WIDTH = 500;
const PHONE_SIDE_GAP = 16;
const FRIEND_EMAIL_MISSING = "Bitte gib die E-Mail-Adresse deines Freundes ein.";
const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";
const CREATED = 201;
const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await openAppAs(page, LOGGED_IN_USER);
});

test("the invite friend dialog stays hidden until the + is clicked", async ({ page }) => {
  await expect(inviteFriendButton(page)).toBeVisible();

  await expect(inviteFriendDialog(page)).toBeHidden();
});

test("the + next to Direktnachrichten opens the invite friend dialog", async ({ page }) => {
  await inviteFriendButton(page).click();

  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("the invite friend dialog shows the help text, the email field and Einladen", async ({
  page,
}) => {
  await inviteFriendButton(page).click();

  await expect(inviteFriendDialog(page)).toContainText(HELP_TEXT);
  await expect(inviteEmailField(page)).toHaveAttribute("placeholder", "beispielname@email.com");
  await expect(inviteButton(page)).toBeVisible();
});

test("the invite friend dialog puts the focus on the email field", async ({ page }) => {
  await inviteFriendButton(page).click();

  await expect(inviteEmailField(page)).toBeFocused();
});

test("the close button closes the invite friend dialog", async ({ page }) => {
  await inviteFriendButton(page).click();

  await inviteCloseButton(page).click();

  await expect(inviteFriendDialog(page)).toBeHidden();
});

test("Escape closes the invite friend dialog", async ({ page }) => {
  await inviteFriendButton(page).click();

  await page.keyboard.press("Escape");

  await expect(inviteFriendDialog(page)).toBeHidden();
});

test("clicking beside the invite friend dialog closes it", async ({ page }) => {
  await inviteFriendButton(page).click();

  await page.mouse.click(SPOT_BESIDE_THE_DIALOG.x, SPOT_BESIDE_THE_DIALOG.y);

  await expect(inviteFriendDialog(page)).toBeHidden();
});

test("clicking inside the invite friend dialog keeps it open", async ({ page }) => {
  await inviteFriendButton(page).click();

  await inviteFriendDialog(page).getByText(HELP_TEXT).click();

  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("selecting text in the dialog and letting go beside it keeps it open", async ({ page }) => {
  await inviteFriendButton(page).click();
  const helpText = await boxOf(inviteFriendDialog(page).getByText(HELP_TEXT));

  await page.mouse.move(helpText.x + helpText.width / 2, helpText.y + helpText.height / 2);
  await page.mouse.down();
  await page.mouse.move(SPOT_BESIDE_THE_DIALOG.x, SPOT_BESIDE_THE_DIALOG.y);
  await page.mouse.up();

  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("closing the invite friend dialog puts the focus back on the +", async ({ page }) => {
  await inviteFriendButton(page).click();

  await inviteCloseButton(page).click();

  await expect(inviteFriendButton(page)).toBeFocused();
});

test("the Freund einladen row sits below the direct message list", async ({ page }) => {
  const list = await boxOf(directMessageList(page));
  const row = await boxOf(inviteFriendRow(page));

  expect(row.y).toBeGreaterThanOrEqual(list.y + list.height);
});

test("the Freund einladen row opens the invite friend dialog", async ({ page }) => {
  await inviteFriendRow(page).click();

  await expect(inviteFriendDialog(page)).toBeVisible();
  await expect(inviteEmailField(page)).toBeFocused();
});

test("closing the dialog opened by the row puts the focus back on the row", async ({ page }) => {
  await inviteFriendRow(page).click();

  await page.keyboard.press("Escape");

  await expect(inviteFriendRow(page)).toBeFocused();
});

test("the invite friend dialog matches the design in the middle of 1920 × 1080", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await inviteFriendButton(page).click();

  const box = await boxOf(inviteFriendDialog(page));
  expect(box.width).toBeCloseTo(DIALOG_WIDTH, 0);
  expect(box.x + box.width / 2).toBeCloseTo(DESKTOP.width / 2, 0);
  expect(box.y + box.height / 2).toBeCloseTo(DESKTOP.height / 2, 0);
});

test("the open invite friend dialog fits on a phone with a gap on both sides", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await inviteFriendButton(page).click();

  const box = await boxOf(inviteFriendDialog(page));
  expect(box.x).toBeCloseTo(PHONE_SIDE_GAP, 0);
  expect(box.x + box.width).toBeCloseTo(PHONE.width - PHONE_SIDE_GAP, 0);
  await expect(inviteButton(page)).toBeInViewport({ ratio: 1 });
  await expectNoHorizontalScroll(page);
});

test("Einladen on an empty field asks for the friend's email and focuses it", async ({ page }) => {
  await inviteFriendButton(page).click();

  await inviteButton(page).click();

  await expect(inviteEmailField(page)).toHaveAccessibleDescription(FRIEND_EMAIL_MISSING);
  await expect(inviteEmailField(page)).toHaveAttribute("aria-invalid", "true");
  await expect(inviteEmailField(page)).toBeFocused();
  await expect(inviteFriendDialog(page)).toBeVisible();
});

test("Einladen with a badly formed email explains the format and sends nothing", async ({
  page,
}) => {
  const invitations = await mockInvitation(page, { status: CREATED });
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill("sofia");

  await inviteEmailField(page).press("Enter");

  await expect(inviteEmailField(page)).toHaveAccessibleDescription(EMAIL_INVALID);
  await expect(inviteEmailField(page)).toBeFocused();
  expect(invitations).toHaveLength(0);
});
