import { describe, expect, expectTypeOf, it } from "vitest";

import { type LiveEvent, liveEventOf } from "./liveEvents";

const FRIEND_ID = 7;
const INVITATION_ID = 3;

describe("liveEventOf", () => {
  it.each([
    ["friend.online", "friendOnline"],
    ["friend.offline", "friendOffline"],
    ["friendship.ended", "friendshipEnded"],
  ])("reads %s with the friend's id", (type, kind) => {
    const message = JSON.stringify({ type, friend_id: FRIEND_ID });

    expect(liveEventOf(message)).toEqual({ kind, friendId: FRIEND_ID });
  });

  it.each([
    ["friend_invitation.sent", "invitationSent"],
    ["friend_invitation.accepted", "invitationAccepted"],
    ["friend_invitation.removed", "invitationRemoved"],
  ])("reads %s with the invitation's id", (type, kind) => {
    const message = JSON.stringify({ type, invitation_id: INVITATION_ID });

    expect(liveEventOf(message)).toEqual({ kind, invitationId: INVITATION_ID });
  });

  it.each([
    ["an event type the backend may add later", '{"type":"channel.created","channel_id":1}'],
    ["an event without its id", '{"type":"friend.online"}'],
    ["an id that is not a number", '{"type":"friend.online","friend_id":"7"}'],
    ["a message without a type", '{"friend_id":7}'],
    ["a message that is not JSON", "friend.online"],
    ["JSON that is no object", "null"],
  ])("ignores %s", (_case, message) => {
    expect(liveEventOf(message)).toEqual({ kind: "unknown" });
  });

  it("names every kind of event the frontend can tell apart", () => {
    expectTypeOf<LiveEvent["kind"]>().toEqualTypeOf<
      | "friendOnline"
      | "friendOffline"
      | "friendshipEnded"
      | "invitationSent"
      | "invitationAccepted"
      | "invitationRemoved"
      | "unknown"
    >();
  });
});
