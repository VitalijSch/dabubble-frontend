import type { Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer } from "./signUpSteps";
import { workspaceMenu } from "./workspaceSteps";

export const inviteFriendButton = (page: Page) =>
  workspaceMenu(page)
    .getByRole("button", { name: "Freund einladen", exact: true })
    .filter({ hasNotText: "Freund einladen" });
export const inviteFriendRow = (page: Page) =>
  workspaceMenu(page).getByRole("button").filter({ hasText: "Freund einladen" });
export const inviteFriendDialog = (page: Page) =>
  page.getByRole("dialog", { name: "Freund einladen" });
export const inviteEmailField = (page: Page) =>
  inviteFriendDialog(page).getByRole("textbox", { name: "E-Mail-Adresse" });
export const inviteButton = (page: Page) =>
  inviteFriendDialog(page).getByRole("button", { name: "Einladen" });
export const inviteCloseButton = (page: Page) =>
  inviteFriendDialog(page).getByRole("button", { name: "Schließen" });

export async function mockInvitation(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    "/api/v1/friends/invitations/",
    (request): unknown => request.postDataJSON(),
    answer,
  );
}
