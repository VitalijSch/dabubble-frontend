import { type BrowserContext, expect, type Page } from "@playwright/test";

import { mockCsrf, OK } from "./loginSteps";
import { answerLikeDjango, corsHeadersFor, type MockedAnswer } from "./signUpSteps";
import { workspaceMenu } from "./workspaceSteps";

export const INVITATION_FROM_LENA = {
  id: 8,
  person: { id: 11, full_name: "Lena Fischer", avatar: null, default_avatar: "avatar_2" },
  accepted_at: null,
};

export const INVITATION_FROM_NOAH = {
  id: 9,
  person: { id: 12, full_name: "Noah Weber", avatar: null, default_avatar: "avatar_6" },
  accepted_at: null,
};

export const invitationsToggle = (page: Page) =>
  workspaceMenu(page).getByRole("button", { name: /^Einladungen/ });

export const invitationsButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: "Einladungen" });
export const invitationsPopover = (page: Page) => page.getByRole("dialog", { name: "Einladungen" });
export const invitationList = (page: Page) =>
  invitationsPopover(page).getByRole("list", { name: "Einladungen" });

export const acceptButton = (page: Page) =>
  invitationList(page).getByRole("button", { name: "Annehmen" });
export const declineButton = (page: Page) =>
  invitationList(page).getByRole("button", { name: "Ablehnen" });
export const replyProblem = (page: Page) => invitationList(page).getByRole("alert");

export const NO_INVITATIONS = "Du hast keine offenen Einladungen.";

const LENAS_INVITATION = `/api/v1/friends/invitations/${INVITATION_FROM_LENA.id}/`;

type Invitation = typeof INVITATION_FROM_LENA;

export function mockReceivedInvitations(target: BrowserContext | Page, invitations: Invitation[]) {
  const onlyPage = {
    count: invitations.length,
    next: null,
    previous: null,
    results: invitations,
  };
  return target.route(isReceivedInvitations, (route) =>
    route.fulfill({ status: OK, headers: corsHeadersFor(route.request()), json: onlyPage }),
  );
}

export function mockReceivedInvitationsFailure(page: Page, status: number) {
  return page.route(isReceivedInvitations, (route) =>
    route.fulfill({ status, headers: corsHeadersFor(route.request()) }),
  );
}

export async function mockAcceptingLena(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    `${LENAS_INVITATION}accept/`,
    (request) => request.method(),
    answer,
  );
}

export async function mockDecliningLena(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(page, LENAS_INVITATION, (request) => request.method(), answer);
}

export async function openInvitationFromLena(page: Page) {
  await invitationsButton(page).click();
  await expect(invitationList(page)).toContainText("Lena Fischer");
}

export function waitForReceivedInvitationsLoad(page: Page) {
  return page.waitForResponse((response) => isReceivedInvitations(new URL(response.url())));
}

function isReceivedInvitations(url: URL): boolean {
  return url.pathname === "/api/v1/friends/invitations/received/";
}
