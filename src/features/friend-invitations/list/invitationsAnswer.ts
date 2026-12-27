import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import type { EveryPageAnswer, Schema } from "@/lib/api";

export type Invitation = { id: number; personName: string; picture: ProfilePicture };

export type InvitationsAnswer =
  | { kind: "loaded"; invitations: Invitation[] }
  | { kind: "loggedOut" }
  | { kind: "temporaryFailure" }
  | { kind: "failed"; message: string };

type BackendInvitation = Schema<"ReceivedInvitation" | "SentInvitation">;

export function invitationsAnswerOf(
  answer: EveryPageAnswer<BackendInvitation>,
  failedMessage: string,
): InvitationsAnswer {
  switch (answer.kind) {
    case "loaded":
      return { kind: "loaded", invitations: answer.items.map(invitationOf) };
    case "failed":
      return { kind: "failed", message: failedMessage };
    case "loggedOut":
    case "temporaryFailure":
      return answer;
  }
}

function invitationOf({ id, person }: BackendInvitation): Invitation {
  return { id, personName: person.full_name, picture: profilePictureOf(person) };
}
