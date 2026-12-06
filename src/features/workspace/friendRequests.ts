import { type ProfilePicture, profilePictureOf } from "@/features/avatars";
import { type Api, isNotLoggedInStatus, type Schema } from "@/lib/api";
import { isTemporaryStatus } from "@/lib/tryAgain";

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

type FailedAnswer = Exclude<FriendsAnswer, { kind: "loaded" }>;
type PageAnswer = { kind: "page"; friends: Friend[]; hasNextPage: boolean } | FailedAnswer;
type PageRequest = { api: Api; signal: AbortSignal | undefined; page: number };

const FIRST_PAGE = 1;
const LOGGED_OUT: FailedAnswer = { kind: "loggedOut" };
const TEMPORARY_FAILURE: FailedAnswer = { kind: "temporaryFailure" };
const FAILED: FailedAnswer = { kind: "failed", message: FRIENDS_NOT_LOADED };

export async function loadFriends(api: Api, signal?: AbortSignal): Promise<FriendsAnswer> {
  const friends: Friend[] = [];
  for (let page = FIRST_PAGE; ; page += 1) {
    const answer = await loadPage({ api, signal, page });
    if (answer.kind !== "page") return answer;
    friends.push(...answer.friends);
    if (!answer.hasNextPage) return { kind: "loaded", friends };
  }
}

async function loadPage(request: PageRequest): Promise<PageAnswer> {
  const delivery = await askForPage(request);
  if (!delivery.isDelivered) return TEMPORARY_FAILURE;
  const { data, response } = delivery.reply;
  if (data === undefined) return answerForFailedStatus(response.status);
  const hasNextPage = typeof data.next === "string";
  return { kind: "page", friends: data.results.map(friendOf), hasNextPage };
}

function answerForFailedStatus(status: number): FailedAnswer {
  if (isNotLoggedInStatus(status)) return LOGGED_OUT;
  if (isTemporaryStatus(status)) return TEMPORARY_FAILURE;
  return FAILED;
}

async function askForPage({ api, signal, page }: PageRequest) {
  try {
    const reply = await api.GET("/api/v1/friends/", { params: { query: { page } }, signal });
    return { isDelivered: true, reply } as const;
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
    isYou: friend.is_you,
  };
}
