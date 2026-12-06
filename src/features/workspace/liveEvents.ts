import { z } from "zod";

const UNKNOWN_EVENT = { kind: "unknown" } as const;
const NOT_JSON = undefined;
const ID = z.number().int().positive();

const liveEventSchema = z.union([
  friendEvent("friend.online", "friendOnline"),
  friendEvent("friend.offline", "friendOffline"),
  friendEvent("friendship.ended", "friendshipEnded"),
  z
    .object({ type: z.literal("friend_invitation.accepted"), invitation_id: ID })
    .transform(({ invitation_id }) => ({
      kind: "invitationAccepted" as const,
      invitationId: invitation_id,
    })),
]);

export type LiveEvent = z.infer<typeof liveEventSchema> | typeof UNKNOWN_EVENT;

export function liveEventOf(message: string): LiveEvent {
  const result = liveEventSchema.safeParse(jsonOf(message));
  return result.success ? result.data : UNKNOWN_EVENT;
}

function friendEvent<Kind extends string>(type: string, kind: Kind) {
  return z
    .object({ type: z.literal(type), friend_id: ID })
    .transform(({ friend_id }) => ({ kind, friendId: friend_id }));
}

function jsonOf(message: string): unknown {
  try {
    return JSON.parse(message);
  } catch {
    return NOT_JSON;
  }
}
