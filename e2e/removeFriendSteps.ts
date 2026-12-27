import { expect, type Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer } from "./signUpSteps";
import { directMessageList } from "./workspaceSteps";

const ELISE = 5;

export const removeFriendButtons = (page: Page) =>
  directMessageList(page).getByRole("button", { name: "Freund entfernen" });
export const removeEliseButton = (page: Page) =>
  directMessageList(page)
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { name: "Elise Roth" }) })
    .getByRole("button", { name: "Freund entfernen" });
export const removeFriendDialog = (page: Page) =>
  page.getByRole("dialog", { name: "Freund entfernen" });
export const confirmRemovalButton = (page: Page) =>
  removeFriendDialog(page).getByRole("button", { name: "Entfernen", exact: true });
export const cancelRemovalButton = (page: Page) =>
  removeFriendDialog(page).getByRole("button", { name: "Abbrechen" });
export const removalProblem = (page: Page) => removeFriendDialog(page).getByRole("alert");

export async function mockRemovingElise(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, `/api/v1/friends/${ELISE}/`, (request) => request.method(), answer);
}

export async function openRemoveEliseDialog(page: Page) {
  await removeEliseButton(page).click();
  await expect(removeFriendDialog(page)).toBeVisible();
}
