import { type Api, askBackend, fetchCsrfCookie, type Schema } from "@/lib/api";

export const INVITATION_NOT_SENT =
  "Die Einladung konnte leider nicht gesendet werden. Bitte versuche es in einem Moment noch einmal.";

export type InvitationResult =
  | { kind: "sent"; personName: string }
  | { kind: "nowFriends"; personName: string }
  | { kind: "notSent"; message: string };

type Invitation = Schema<"SentInvitation"> | Schema<"ReceivedInvitation">;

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
  if (answer.kind !== "accepted") return NOT_SENT;
  return successOf(answer.status, answer.data);
}

function successOf(status: number, invitation: Invitation | undefined): InvitationResult {
  if (invitation === undefined) return NOT_SENT;
  const personName = invitation.person.full_name;
  if (status === THEIR_INVITATION_ACCEPTED) return { kind: "nowFriends", personName };
  return { kind: "sent", personName };
}
