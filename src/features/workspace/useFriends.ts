import { type QueryClient, useQuery, type UseQueryResult } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";
import { signalWithTimeLimit } from "@/lib/timeLimit";
import { hasFailedEveryQuickTry, TemporaryFailure } from "@/lib/tryAgain";

import { type Friend, FRIENDS_NOT_LOADED, loadFriends } from "./friendRequests";

export type FriendsState =
  | { kind: "loading" }
  | { kind: "reconnecting" }
  | { kind: "noConnection" }
  | { kind: "loaded"; friends: Friend[] }
  | { kind: "loggedOut" }
  | { kind: "failed"; message: string };

const LOADING: FriendsState = { kind: "loading" };
const RECONNECTING: FriendsState = { kind: "reconnecting" };
const NO_CONNECTION: FriendsState = { kind: "noConnection" };
const FAILED: FriendsState = { kind: "failed", message: FRIENDS_NOT_LOADED };
const FRIENDS = "friends";
const ONE_TRY_TIME_LIMIT_MS = 10_000;

export function useFriends(): FriendsState {
  const freshKey = useFreshKeyWhenPageHidden();
  const query = useQuery({
    queryKey: [FRIENDS, freshKey],
    queryFn: ({ signal }) => loadUntilFinalAnswer(signal),
  });

  return stateOf(query);
}

export async function reloadFriends(queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: [FRIENDS] });
  return queryClient.invalidateQueries({ queryKey: [FRIENDS] });
}

async function loadUntilFinalAnswer(signal: AbortSignal): Promise<FriendsState> {
  const answer = await loadFriends(api, signalWithTimeLimit(signal, ONE_TRY_TIME_LIMIT_MS));
  if (answer.kind === "temporaryFailure") {
    throw new TemporaryFailure("Loading the friends failed for now; trying again.");
  }
  return answer;
}

function stateOf(query: UseQueryResult<FriendsState>): FriendsState {
  if (query.data !== undefined) return query.data;
  if (query.isError) return FAILED;
  if (query.isPaused || hasFailedEveryQuickTry(query.failureCount)) return NO_CONNECTION;
  return query.failureCount > 0 ? RECONNECTING : LOADING;
}
