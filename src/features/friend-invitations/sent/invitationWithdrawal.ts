import { type Api, sendChange } from "@/lib/api";

export const INVITATION_NOT_WITHDRAWN =
  "Deine Einladung konnte leider nicht zurückgezogen werden. Bitte versuche es noch einmal.";

type WithdrawalResult = { ok: true } | { ok: false; message: string };

export async function withdrawInvitation(
  api: Api,
  invitationId: number,
): Promise<WithdrawalResult> {
  const outcome = await sendChange(api, () =>
    api.DELETE("/api/v1/friends/invitations/{invitation_id}/", {
      params: { path: { invitation_id: invitationId } },
    }),
  );
  switch (outcome) {
    case "delivered":
    case "gone":
      return { ok: true };
    case "notSent":
      return { ok: false, message: INVITATION_NOT_WITHDRAWN };
  }
}
