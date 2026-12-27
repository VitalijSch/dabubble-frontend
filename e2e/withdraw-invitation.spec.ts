import { expect, test } from "./fixtures";
import { INVITATION_TO_SOFIA } from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import { invitationsButton } from "./receivedInvitationSteps";
import {
  INVITATION_TO_PAUL,
  mockSentInvitations,
  mockWithdrawingPaulsInvitation,
  sentHeading,
  sentInvitationList,
  withdrawPaulsButton,
} from "./sentInvitationSteps";
import { logIn } from "./session";
import { heldAnswer, NO_CONTENT } from "./signUpSteps";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const NOT_FOUND = 404;
const SERVER_ERROR = 500;
const INVITATION_NOT_WITHDRAWN =
  "Deine Einladung konnte leider nicht zurückgezogen werden. Bitte versuche es noch einmal.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await mockSentInvitations(page, [INVITATION_TO_PAUL, INVITATION_TO_SOFIA]);
  await openAppAs(page, LOGGED_IN_USER);
  await invitationsButton(page).click();
  await expect(sentInvitationList(page)).toContainText("Paul Brandt");
});

test("Zurückziehen takes only this invitation out of the list", async ({ page }) => {
  const withdrawals = await mockWithdrawingPaulsInvitation(page, { status: NO_CONTENT });
  await mockSentInvitations(page, [INVITATION_TO_SOFIA]);

  await withdrawPaulsButton(page).click();

  await expect(sentInvitationList(page)).not.toContainText("Paul Brandt");
  await expect(sentInvitationList(page)).toContainText("Sofia Müller");
  expect(withdrawals).toEqual(["DELETE"]);
});

test("withdrawing the last invitation hides the sent part", async ({ page }) => {
  await mockWithdrawingPaulsInvitation(page, { status: NO_CONTENT });
  await mockSentInvitations(page, []);

  await withdrawPaulsButton(page).click();

  await expect(sentHeading(page)).toHaveCount(0);
});

test("an invitation that is already gone leaves the list without a message", async ({ page }) => {
  await mockWithdrawingPaulsInvitation(page, { status: NOT_FOUND });
  await mockSentInvitations(page, [INVITATION_TO_SOFIA]);

  await withdrawPaulsButton(page).click();

  await expect(sentInvitationList(page)).not.toContainText("Paul Brandt");
  await expect(sentInvitationList(page).getByRole("alert")).toHaveCount(0);
});

test("a failed withdrawal says so and can be tried again", async ({ page }) => {
  await mockWithdrawingPaulsInvitation(page, { status: SERVER_ERROR });

  await withdrawPaulsButton(page).click();

  await expect(sentInvitationList(page).getByRole("alert")).toHaveText(INVITATION_NOT_WITHDRAWN);
  await expect(withdrawPaulsButton(page)).toBeEnabled();
});

test("a double click on Zurückziehen sends one request and locks the button", async ({ page }) => {
  const answer = heldAnswer();
  const withdrawals = await mockWithdrawingPaulsInvitation(page, {
    status: SERVER_ERROR,
    holdUntil: answer.released,
  });

  await withdrawPaulsButton(page).dblclick();

  await expect(withdrawPaulsButton(page)).toBeDisabled();
  answer.release();
  await expect(sentInvitationList(page).getByRole("alert")).toBeVisible();
  expect(withdrawals).toEqual(["DELETE"]);
});
