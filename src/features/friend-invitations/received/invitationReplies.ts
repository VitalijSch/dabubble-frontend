import { type Api, type ChangeOutcome, sendChange } from "@/lib/api";

export const INVITATION_GONE = "Diese Einladung gibt es nicht mehr.";
export const REPLY_NOT_SENT =
  "Deine Antwort konnte leider nicht gesendet werden. Bitte versuche es noch einmal.";

export type ReplyResult =
  { kind: "delivered" } | { kind: "gone"; message: string } | { kind: "notSent"; message: string };

export async function acceptInvitation(api: Api, invitationId: number): Promise<ReplyResult> {
  const outcome = await sendChange(api, () =>
    api.POST("/api/v1/friends/invitations/{invitation_id}/accept/", {
      params: { path: { invitation_id: invitationId } },
    }),
  );
  return resultOf(outcome);
}

export async function declineInvitation(api: Api, invitationId: number): Promise<ReplyResult> {
  const outcome = await sendChange(api, () =>
    api.DELETE("/api/v1/friends/invitations/{invitation_id}/", {
      params: { path: { invitation_id: invitationId } },
    }),
  );
  return resultOf(outcome);
}

function resultOf(outcome: ChangeOutcome): ReplyResult {
  switch (outcome) {
    case "delivered":
      return { kind: "delivered" };
    case "gone":
      return { kind: "gone", message: INVITATION_GONE };
    case "notSent":
      return { kind: "notSent", message: REPLY_NOT_SENT };
  }
}
