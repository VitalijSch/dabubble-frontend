import { type Api, loadEveryPage } from "@/lib/api";

import { type InvitationsAnswer, invitationsAnswerOf } from "../list/invitationsAnswer";

export const SENT_INVITATIONS_NOT_LOADED =
  "Deine gesendeten Einladungen konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export async function loadSentInvitations(
  api: Api,
  signal?: AbortSignal,
): Promise<InvitationsAnswer> {
  const answer = await loadEveryPage((page) =>
    api.GET("/api/v1/friends/invitations/sent/", { params: { query: { page } }, signal }),
  );
  return invitationsAnswerOf(answer, SENT_INVITATIONS_NOT_LOADED);
}
