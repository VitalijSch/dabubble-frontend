import { type Api, askBackend, fetchCsrfCookie, firstMessage, type Schema } from "@/lib/api";

export const INVITATION_NOT_SENT =
  "Die Einladung konnte leider nicht gesendet werden. Bitte versuche es in einem Moment noch einmal.";

export type InvitationResult =
  | { kind: "sent"; personName: string }
  | { kind: "nowFriends"; personName: string }
  | { kind: "emailRefused"; message: string }
  | { kind: "notSent"; message: string };

type Invitation = Schema<"SentInvitation"> | Schema<"ReceivedInvitation">;
type InvitationMessages = Schema<"InvitationRequestValidationError">;

const THEIR_INVITATION_ACCEPTED = 200;
const NOT_SENT: InvitationResult = { kind: "notSent", message: INVITATION_NOT_SENT };

export async function sendInvitation(api: Api, email: string): Promise<InvitationResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return NOT_SENT;
  return postInvitation(api, email);
}

async function postInvitation(api: Api, email: string): Promise<InvitationResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/friends/invitations/", { body: { email } }),
    INVITATION_NOT_SENT,
  );
  switch (answer.kind) {
    case "accepted":
      return successOf(answer.status, answer.data);
    case "invalid":
      return explainRefusal(answer.errors);
    case "refused":
    case "failed":
      return { kind: "notSent", message: answer.message };
  }
}

function successOf(status: number, invitation: Invitation | undefined): InvitationResult {
  if (invitation === undefined) return NOT_SENT;
  const personName = invitation.person.full_name;
  if (status === THEIR_INVITATION_ACCEPTED) return { kind: "nowFriends", personName };
  return { kind: "sent", personName };
}

function explainRefusal(messages: InvitationMessages): InvitationResult {
  const aboutTheEmail = firstMessage(messages.email);
  if (aboutTheEmail) return { kind: "emailRefused", message: aboutTheEmail };
  return {
    kind: "notSent",
    message: firstMessage(messages.non_field_errors) ?? INVITATION_NOT_SENT,
  };
}
