import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import type { Api, Schema } from "@/lib/api";

export const FRIENDS_NOT_LOADED =
  "Deine Freunde konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export type Friend = {
  id: number;
  fullName: string;
  picture: ProfilePicture;
  isOnline: boolean;
};

export type FriendsAnswer =
  { kind: "loaded"; friends: Friend[] } | { kind: "failed"; message: string };

const FAILED: FriendsAnswer = { kind: "failed", message: FRIENDS_NOT_LOADED };

export async function loadFriends(api: Api, signal?: AbortSignal): Promise<FriendsAnswer> {
  const { data } = await api.GET("/api/v1/friends/", { signal });
  if (data === undefined) return FAILED;
  return { kind: "loaded", friends: data.results.map(friendOf) };
}

function friendOf(friend: Schema<"Friend">): Friend {
  return {
    id: friend.id,
    fullName: friend.full_name,
    picture: profilePictureOf(friend),
    isOnline: friend.is_online,
  };
}
