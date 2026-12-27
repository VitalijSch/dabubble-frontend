import { expect, test } from "./fixtures";
import { LOGGED_IN_USER } from "./loginSteps";
import {
  confirmRemovalButton,
  mockRemovingElise,
  openRemoveEliseDialog,
  removeFriendDialog,
} from "./removeFriendSteps";
import { logIn } from "./session";
import { NO_CONTENT } from "./signUpSteps";
import { directMessageList, FRIENDS, mockFriends, openAppAs } from "./workspaceSteps";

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
