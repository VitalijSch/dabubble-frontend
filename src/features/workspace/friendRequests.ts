import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import { type Api, loadEveryPage, type Schema } from "@/lib/api";

export const FRIENDS_NOT_LOADED =
  "Deine Freunde konnten gerade nicht geladen werden. Bitte lade die Seite neu.";

export type Friend = {
  id: number;
  fullName: string;
  picture: ProfilePicture;
  isOnline: boolean;
  isYou: boolean;
};

export type FriendsAnswer =
  | { kind: "loaded"; friends: Friend[] }
  | { kind: "loggedOut" }
  | { kind: "temporaryFailure" }
  | { kind: "failed"; message: string };

export async function loadFriends(api: Api, signal?: AbortSignal): Promise<FriendsAnswer> {
  const answer = await loadEveryPage((page) =>
    api.GET("/api/v1/friends/", { params: { query: { page } }, signal }),
  );
  switch (answer.kind) {
    case "loaded":
      return { kind: "loaded", friends: answer.items.map(friendOf) };
    case "failed":
      return { kind: "failed", message: FRIENDS_NOT_LOADED };
    case "loggedOut":
    case "temporaryFailure":
      return answer;
  }
}

function friendOf(friend: Schema<"Friend">): Friend {
  return {
    id: friend.id,
    fullName: friend.full_name,
    picture: profilePictureOf(friend),
    isOnline: friend.is_online,
    isYou: friend.is_you,
  };
}
