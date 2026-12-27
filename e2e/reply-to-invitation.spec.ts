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
  INVITATION_FROM_LENA,
  invitationList,
  invitationsToggle,
  mockAcceptingLena,
  mockReceivedInvitations,
  replyProblem,
} from "./receivedInvitationSteps";
import { logIn } from "./session";
import { heldAnswer } from "./signUpSteps";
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
  await expect(invitationList(page)).toContainText("Lena Fischer");
});

test("Annehmen turns the invitation into a friend", async ({ page }) => {
  const replies = await mockAcceptingLena(page, { status: OK, body: LENAS_INVITATION_ACCEPTED });
  await mockReceivedInvitations(page, []);
  await mockFriends(page, [...FRIENDS, LENA_AS_FRIEND]);

  await acceptButton(page).click();

  await expect(directMessageList(page)).toContainText("Lena Fischer");
  await expect(invitationsToggle(page)).toBeHidden();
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
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(LENAS_EMAIL);

  await inviteButton(page).click();

  await expect(invitationsToggle(page)).toBeHidden();
});
