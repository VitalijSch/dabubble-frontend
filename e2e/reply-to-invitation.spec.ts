import { expect, test } from "./fixtures";
import {
  inviteButton,
  inviteEmailField,
  inviteFriendButton,
  LENA_AS_FRIEND,
  LENAS_EMAIL,
  LENAS_INVITATION_ACCEPTED,
  mockInvitation,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER, OK } from "./loginSteps";
import {
  acceptButton,
  declineButton,
  INVITATION_FROM_LENA,
  invitationsButton,
  invitationsPopover,
  mockAcceptingLena,
  mockDecliningLena,
  mockReceivedInvitations,
  NO_INVITATIONS,
  openInvitationFromLena,
  replyProblem,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import { heldAnswer, NO_CONTENT } from "./signUpSteps";
import { directMessageList, FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const NOT_FOUND = 404;
const SERVER_ERROR = 500;
const INVITATION_GONE = "Diese Einladung gibt es nicht mehr.";
const REPLY_NOT_SENT =
  "Deine Antwort konnte leider nicht gesendet werden. Bitte versuche es noch einmal.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
  await openAppAs(page, LOGGED_IN_USER);
  await openInvitationFromLena(page);
});

test("Annehmen turns the invitation into a friend", async ({ page }) => {
  const replies = await mockAcceptingLena(page, { status: OK, body: LENAS_INVITATION_ACCEPTED });
  await mockReceivedInvitations(page, []);
  await mockFriends(page, [...FRIENDS, LENA_AS_FRIEND]);

  await acceptButton(page).click();

  await expect(directMessageList(page)).toContainText("Lena Fischer");
  await expect(invitationsPopover(page)).toContainText(NO_INVITATIONS);
  expect(replies).toEqual(["POST"]);
});

test("Annehmen stays disabled while the reply is on its way", async ({ page }) => {
  const answer = heldAnswer();
  await mockAcceptingLena(page, { status: SERVER_ERROR, holdUntil: answer.released });

  await acceptButton(page).click();

  await expect(acceptButton(page)).toBeDisabled();
  answer.release();
  await expect(acceptButton(page)).toBeEnabled();
});

test("a double click on Annehmen sends one request", async ({ page }) => {
  const answer = heldAnswer();
  const replies = await mockAcceptingLena(page, {
    status: SERVER_ERROR,
    holdUntil: answer.released,
  });

  await acceptButton(page).dblclick();

  await expect(acceptButton(page)).toBeDisabled();
  answer.release();
  await expect(replyProblem(page)).toBeVisible();
  expect(replies).toEqual(["POST"]);
});

test("a failed Annehmen says so and can be tried again", async ({ page }) => {
  await mockAcceptingLena(page, { status: SERVER_ERROR });

  await acceptButton(page).click();

  await expect(replyProblem(page)).toHaveText(REPLY_NOT_SENT);
  await expect(acceptButton(page)).toBeEnabled();
});

test("Annehmen on a withdrawn invitation says it no longer exists", async ({ page }) => {
  await mockAcceptingLena(page, { status: NOT_FOUND });

  await acceptButton(page).click();

  await expect(replyProblem(page)).toHaveText(INVITATION_GONE);
  await expect(acceptButton(page)).toBeHidden();
});

test("inviting someone back removes the invitation they sent", async ({ page }) => {
  await mockInvitation(page, { status: OK, body: LENAS_INVITATION_ACCEPTED });
  await mockReceivedInvitations(page, []);
  await page.keyboard.press("Escape");
  await expect(invitationsButton(page)).toHaveText("1");
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(LENAS_EMAIL);

  await inviteButton(page).click();

  await expect(invitationsButton(page)).toHaveText("");
});

test("Ablehnen removes the invitation without adding a friend", async ({ page }) => {
  const replies = await mockDecliningLena(page, { status: NO_CONTENT });
  await mockReceivedInvitations(page, []);

  await declineButton(page).click();

  await expect(invitationsPopover(page)).toContainText(NO_INVITATIONS);
  await expect(directMessageList(page)).not.toContainText("Lena Fischer");
  expect(replies).toEqual(["DELETE"]);
});

test("both replies stay disabled while Ablehnen is on its way", async ({ page }) => {
  const answer = heldAnswer();
  await mockDecliningLena(page, { status: SERVER_ERROR, holdUntil: answer.released });

  await declineButton(page).click();

  await expect(declineButton(page)).toBeDisabled();
  await expect(acceptButton(page)).toBeDisabled();
  answer.release();
  await expect(replyProblem(page)).toHaveText(REPLY_NOT_SENT);
  await expect(declineButton(page)).toBeEnabled();
});

test("a double click on Ablehnen sends one request", async ({ page }) => {
  const answer = heldAnswer();
  const replies = await mockDecliningLena(page, {
    status: SERVER_ERROR,
    holdUntil: answer.released,
  });

  await declineButton(page).dblclick();

  await expect(declineButton(page)).toBeDisabled();
  answer.release();
  await expect(replyProblem(page)).toBeVisible();
  expect(replies).toEqual(["DELETE"]);
});
