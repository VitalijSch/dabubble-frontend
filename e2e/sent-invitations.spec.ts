import { expect, test } from "./fixtures";
import {
  CREATED,
  INVITATION_TO_SOFIA,
  inviteButton,
  inviteCloseButton,
  inviteEmailField,
  inviteFriendButton,
  mockInvitation,
  SOFIAS_EMAIL,
  successNote,
} from "./inviteFriendSteps";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  INVITATION_FROM_LENA,
  invitationList,
  invitationsButton,
  invitationsPopover,
  mockReceivedInvitations,
} from "./receivedInvitationSteps";
import {
  INVITATION_TO_PAUL,
  mockSentInvitations,
  mockSentInvitationsFailure,
  sentHeading,
  sentInvitationList,
  waitForSentInvitationsLoad,
} from "./sentInvitationSteps";
import { logIn } from "./session";
import { FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const NOT_FOUND = 404;
const SENT_INVITATIONS_NOT_LOADED =
  "Deine gesendeten Einladungen konnten gerade nicht geladen werden.";

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await mockReceivedInvitations(page, [INVITATION_FROM_LENA]);
});

test("the popover shows whom you invited, in the order the backend sends", async ({ page }) => {
  await mockSentInvitations(page, [INVITATION_TO_PAUL, INVITATION_TO_SOFIA]);
  await openAppAs(page, LOGGED_IN_USER);

  await invitationsButton(page).click();

  await expect(sentHeading(page)).toBeVisible();
  await expect(sentInvitationList(page).getByRole("listitem")).toContainText([
    "Paul Brandt",
    "Sofia Müller",
  ]);
});

test("the icon counts only the invitations you received", async ({ page }) => {
  const sentInvitationsLoad = waitForSentInvitationsLoad(page);
  await mockSentInvitations(page, [INVITATION_TO_PAUL, INVITATION_TO_SOFIA]);

  await openAppAs(page, LOGGED_IN_USER);

  await sentInvitationsLoad;
  await expect(invitationsButton(page)).toHaveText("1");
});

test("the popover has no sent part when you invited nobody", async ({ page }) => {
  const sentInvitationsLoad = waitForSentInvitationsLoad(page);
  await openAppAs(page, LOGGED_IN_USER);
  await sentInvitationsLoad;

  await invitationsButton(page).click();

  await expect(invitationList(page)).toContainText("Lena Fischer");
  await expect(sentHeading(page)).toHaveCount(0);
});

test("only the sent part says so when the sent invitations cannot be loaded", async ({ page }) => {
  await mockSentInvitationsFailure(page, NOT_FOUND);
  await openAppAs(page, LOGGED_IN_USER);
  await expect(invitationsButton(page)).toHaveText("1");

  await invitationsButton(page).click();

  await expect(invitationsPopover(page).getByRole("alert")).toContainText(
    SENT_INVITATIONS_NOT_LOADED,
  );
  await expect(invitationList(page)).toContainText("Lena Fischer");
});

test("a friend you just invited shows up without a live connection", async ({ page }) => {
  const sentInvitationsLoad = waitForSentInvitationsLoad(page);
  await openAppAs(page, LOGGED_IN_USER);
  await sentInvitationsLoad;
  await mockInvitation(page, { status: CREATED, body: INVITATION_TO_SOFIA });
  await mockSentInvitations(page, [INVITATION_TO_SOFIA]);
  await inviteFriendButton(page).click();
  await inviteEmailField(page).fill(SOFIAS_EMAIL);
  await inviteButton(page).click();
  await expect(successNote(page)).toBeVisible();
  await inviteCloseButton(page).click();

  await invitationsButton(page).click();

  await expect(sentInvitationList(page)).toContainText("Sofia Müller");
});
