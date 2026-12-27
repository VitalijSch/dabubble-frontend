import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import { type Api, loadEveryPage, type Schema } from "@/lib/api";

export const INVITATIONS_NOT_LOADED =
  "Deine Einladungen konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export type ReceivedInvitation = { id: number; personName: string; picture: ProfilePicture };

type ReceivedInvitationsAnswer =
  | { kind: "loaded"; invitations: ReceivedInvitation[] }
  | { kind: "loggedOut" }
  | { kind: "temporaryFailure" }
  | { kind: "failed"; message: string };

export async function loadReceivedInvitations(
  api: Api,
  signal?: AbortSignal,
): Promise<ReceivedInvitationsAnswer> {
  const answer = await loadEveryPage((page) =>
    api.GET("/api/v1/friends/invitations/received/", { params: { query: { page } }, signal }),
  );
  switch (answer.kind) {
    case "loaded":
      return { kind: "loaded", invitations: answer.items.map(receivedInvitationOf) };
    case "failed":
      return { kind: "failed", message: INVITATIONS_NOT_LOADED };
    case "loggedOut":
    case "temporaryFailure":
      return answer;
  }
}

function receivedInvitationOf({ id, person }: Schema<"ReceivedInvitation">): ReceivedInvitation {
  return { id, personName: person.full_name, picture: profilePictureOf(person) };
}
