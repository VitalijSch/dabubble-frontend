import type { BrowserContext, Page } from "@playwright/test";

import { mockCsrf } from "./loginSteps";
import {
  answerWithInvitations,
  type Invitation,
  invitationsPopover,
} from "./receivedInvitationSteps";
import { answerLikeDjango, corsHeadersFor, type MockedAnswer } from "./signUpSteps";

export const INVITATION_TO_PAUL = {
  id: 10,
  person: { id: 13, full_name: "Paul Brandt", avatar: null, default_avatar: "avatar_3" },
  accepted_at: null,
};

export const sentHeading = (page: Page) =>
  invitationsPopover(page).getByRole("heading", { name: "Gesendet" });
export const sentInvitationList = (page: Page) =>
  invitationsPopover(page).getByRole("list", { name: "Gesendete Einladungen" });
export const withdrawPaulsButton = (page: Page) =>
  sentInvitationList(page)
    .getByRole("listitem")
    .filter({ hasText: "Paul Brandt" })
    .getByRole("button", { name: "Zurückziehen" });

export function mockSentInvitations(target: BrowserContext | Page, invitations: Invitation[]) {
  return target.route(isSentInvitations, (route) => answerWithInvitations(route, invitations));
}

export function mockSentInvitationsFailure(page: Page, status: number) {
  return page.route(isSentInvitations, (route) =>
    route.fulfill({ status, headers: corsHeadersFor(route.request()) }),
  );
}

export async function mockWithdrawingPaulsInvitation(page: Page, answer: MockedAnswer) {
  await mockCsrf(page);
  return answerLikeDjango(
    page,
    `/api/v1/friends/invitations/${INVITATION_TO_PAUL.id}/`,
    (request) => request.method(),
    answer,
  );
}

export function waitForSentInvitationsLoad(page: Page) {
  return page.waitForResponse((response) => isSentInvitations(new URL(response.url())));
}

function isSentInvitations(url: URL): boolean {
  return url.pathname === "/api/v1/friends/invitations/sent/";
}
