import type { Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import { answerLikeDjango, type MockedAnswer } from "./signUpSteps";
import { noConnection, workspaceMenu } from "./workspaceSteps";

export const CREATED = 201;
export const SOFIAS_EMAIL = "sofia@beispiel.de";
export const INVITATION_TO_SOFIA = {
  id: 7,
  person: { id: 9, full_name: "Sofia Müller", avatar: null, default_avatar: "avatar_1" },
  accepted_at: null,
};

export const THEIR_INVITATION_ACCEPTED = 200;
export const LENAS_EMAIL = "lena@beispiel.de";
export const LENA_AS_FRIEND = {
  id: 11,
  full_name: "Lena Fischer",
  avatar: null,
  default_avatar: "avatar_2",
  is_online: false,
  is_you: false,
};
export const LENAS_INVITATION_ACCEPTED = {
  id: 8,
  person: { id: 11, full_name: "Lena Fischer", avatar: null, default_avatar: "avatar_2" },
  accepted_at: "2026-12-10T09:00:00Z",
};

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
export const successNote = (page: Page) => inviteFriendDialog(page).getByRole("status");
export const inviteCloseButton = (page: Page) =>
  inviteFriendDialog(page).getByRole("button", { name: "Schließen" });

const INVITATIONS = "/api/v1/friends/invitations/";

export async function mockInvitation(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, INVITATIONS, (request): unknown => request.postDataJSON(), answer);
}

export async function loseInvitation(page: Page) {
  await mockCsrf(page);
  await page.route(`**${INVITATIONS}`, noConnection);
}
