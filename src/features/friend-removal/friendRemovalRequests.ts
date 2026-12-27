import { type Api, sendChange } from "@/lib/api";

export const FRIEND_NOT_REMOVED =
  "Dein Freund konnte leider nicht entfernt werden. Bitte versuche es noch einmal.";

export type RemovalResult = { ok: true } | { ok: false; message: string };

export async function removeFriend(api: Api, friendId: number): Promise<RemovalResult> {
  const outcome = await sendChange(api, () =>
    api.DELETE("/api/v1/friends/{user_id}/", { params: { path: { user_id: friendId } } }),
  );
  switch (outcome) {
    case "delivered":
    case "gone":
      return { ok: true };
    case "notSent":
      return { ok: false, message: FRIEND_NOT_REMOVED };
  }
}
