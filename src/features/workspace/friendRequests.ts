import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import type { Api, Schema } from "@/lib/api";
import { isTemporaryStatus } from "@/lib/tryAgain";

export const FRIENDS_NOT_LOADED =
  "Deine Freunde konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export type Friend = {
  id: number;
  fullName: string;
  picture: ProfilePicture;
  isOnline: boolean;
};

export type FriendsAnswer =
  | { kind: "loaded"; friends: Friend[] }
  | { kind: "loggedOut" }
  | { kind: "temporaryFailure" }
  | { kind: "failed"; message: string };

const NOT_LOGGED_IN_STATUSES = new Set([401, 403]);
const LOGGED_OUT: FriendsAnswer = { kind: "loggedOut" };
const TEMPORARY_FAILURE: FriendsAnswer = { kind: "temporaryFailure" };
const FAILED: FriendsAnswer = { kind: "failed", message: FRIENDS_NOT_LOADED };

export async function loadFriends(api: Api, signal?: AbortSignal): Promise<FriendsAnswer> {
  const delivery = await askForFriends(api, signal);
  if (!delivery.isDelivered) return TEMPORARY_FAILURE;
  const { data, response } = delivery.reply;
  if (data !== undefined) return { kind: "loaded", friends: data.results.map(friendOf) };
  return answerForFailedStatus(response.status);
}

function answerForFailedStatus(status: number): FriendsAnswer {
  if (NOT_LOGGED_IN_STATUSES.has(status)) return LOGGED_OUT;
  if (isTemporaryStatus(status)) return TEMPORARY_FAILURE;
  return FAILED;
}

async function askForFriends(api: Api, signal: AbortSignal | undefined) {
  try {
    return { isDelivered: true, reply: await api.GET("/api/v1/friends/", { signal }) } as const;
  } catch {
    return { isDelivered: false } as const;
  }
}

function friendOf(friend: Schema<"Friend">): Friend {
  return {
    id: friend.id,
    fullName: friend.full_name,
    picture: profilePictureOf(friend),
    isOnline: friend.is_online,
  };
}
