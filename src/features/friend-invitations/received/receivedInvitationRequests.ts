import { type Api, loadEveryPage } from "@/lib/api";

import { type InvitationsAnswer, invitationsAnswerOf } from "../list/invitationsAnswer";

export const INVITATIONS_NOT_LOADED =
  "Deine Einladungen konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export async function loadReceivedInvitations(
  api: Api,
  signal?: AbortSignal,
): Promise<InvitationsAnswer> {
  const answer = await loadEveryPage((page) =>
    api.GET("/api/v1/friends/invitations/received/", { params: { query: { page } }, signal }),
  );
  return invitationsAnswerOf(answer, INVITATIONS_NOT_LOADED);
}
