import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  cancelRemovalButton,
  confirmRemovalButton,
  mockRemovingElise,
  openRemoveEliseDialog,
  removalProblem,
  removeEliseButton,
  removeFriendDialog,
} from "./removeFriendSteps";
import { logIn } from "./session";
import { heldAnswer, NO_CONTENT } from "./signUpSteps";
import { directMessageList, FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

const NOT_FOUND = 404;
const SERVER_ERROR = 500;
const FRIEND_NOT_REMOVED =
  "Dein Freund konnte leider nicht entfernt werden. Bitte versuche es noch einmal.";
const FRIENDS_WITHOUT_ELISE = FRIENDS.filter((friend) => friend.full_name !== "Elise Roth");

test.beforeEach(async ({ context, baseURL, page }) => {
  await logIn(context, baseURL);
  await mockFriends(page, FRIENDS);
  await openAppAs(page, LOGGED_IN_USER);
});

test("Entfernen takes the friend out of the direct message list", async ({ page }) => {
  const removals = await mockRemovingElise(page, { status: NO_CONTENT });
  await openRemoveEliseDialog(page);
  await expect(removeFriendDialog(page)).toContainText("Elise Roth");
  await mockFriends(page, FRIENDS_WITHOUT_ELISE);

  await confirmRemovalButton(page).click();

  await expect(directMessageList(page)).not.toContainText("Elise Roth");
  await expect(directMessageList(page)).toContainText("Sofia Müller");
  await expect(removeFriendDialog(page)).toBeHidden();
  expect(removals).toEqual(["DELETE"]);
});

test("Abbrechen keeps the friend and puts the focus back on the button", async ({ page }) => {
  const removals = await mockRemovingElise(page, { status: NO_CONTENT });
  await openRemoveEliseDialog(page);

  await cancelRemovalButton(page).click();

  await expect(removeFriendDialog(page)).toBeHidden();
  await expect(removeEliseButton(page)).toBeFocused();
  await expect(directMessageList(page)).toContainText("Elise Roth");
  expect(removals).toEqual([]);
});

test("a failed removal says so and can be tried again", async ({ page }) => {
  await mockRemovingElise(page, { status: SERVER_ERROR });
  await openRemoveEliseDialog(page);

  await confirmRemovalButton(page).click();

  await expect(removalProblem(page)).toHaveText(FRIEND_NOT_REMOVED);
  await expect(confirmRemovalButton(page)).toBeEnabled();
});

test("reopening the dialog hides the message about the last try", async ({ page }) => {
  await mockRemovingElise(page, { status: SERVER_ERROR });
  await openRemoveEliseDialog(page);
  await confirmRemovalButton(page).click();
  await expect(removalProblem(page)).toBeVisible();
  await cancelRemovalButton(page).click();

  await openRemoveEliseDialog(page);

  await expect(removalProblem(page)).toHaveCount(0);
});

test("a friend who is already gone leaves the list without a message", async ({ page }) => {
  await mockRemovingElise(page, { status: NOT_FOUND });
  await openRemoveEliseDialog(page);
  await mockFriends(page, FRIENDS_WITHOUT_ELISE);

  await confirmRemovalButton(page).click();

  await expect(directMessageList(page)).not.toContainText("Elise Roth");
  await expect(removeFriendDialog(page)).toBeHidden();
});

test("a double click on Entfernen sends one request and locks both buttons", async ({ page }) => {
  const answer = heldAnswer();
  const removals = await mockRemovingElise(page, {
    status: SERVER_ERROR,
    holdUntil: answer.released,
  });
  await openRemoveEliseDialog(page);

  await confirmRemovalButton(page).dblclick();

  await expect(confirmRemovalButton(page)).toBeDisabled();
  await expect(cancelRemovalButton(page)).toBeDisabled();
  answer.release();
  await expect(removalProblem(page)).toBeVisible();
  expect(removals).toEqual(["DELETE"]);
});
