import { type Api, deliver, fetchCsrfCookie } from "@/lib/api";

export const INVITATION_GONE = "Diese Einladung gibt es nicht mehr.";
export const REPLY_NOT_SENT =
  "Deine Antwort konnte leider nicht gesendet werden. Bitte versuche es noch einmal.";

export type ReplyResult =
  { kind: "delivered" } | { kind: "gone"; message: string } | { kind: "notSent"; message: string };

type SendReply = () => Promise<{ response: Response }>;

const NOT_FOUND = 404;
const NOT_SENT: ReplyResult = { kind: "notSent", message: REPLY_NOT_SENT };

export function acceptInvitation(api: Api, invitationId: number): Promise<ReplyResult> {
  return sendWithCsrfToken(api, () =>
    api.POST("/api/v1/friends/invitations/{invitation_id}/accept/", {
      params: { path: { invitation_id: invitationId } },
    }),
  );
}

export function declineInvitation(api: Api, invitationId: number): Promise<ReplyResult> {
  return sendWithCsrfToken(api, () =>
    api.DELETE("/api/v1/friends/invitations/{invitation_id}/", {
      params: { path: { invitation_id: invitationId } },
    }),
  );
}

async function sendWithCsrfToken(api: Api, sendReply: SendReply): Promise<ReplyResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return NOT_SENT;
  const delivery = await deliver(sendReply);
  return delivery.isDelivered ? resultOf(delivery.reply.response) : NOT_SENT;
}

function resultOf(response: Response): ReplyResult {
  if (response.ok) return { kind: "delivered" };
  if (response.status === NOT_FOUND) return { kind: "gone", message: INVITATION_GONE };
  return NOT_SENT;
}
