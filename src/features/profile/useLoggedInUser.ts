import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { useCallback } from "react";

import { api } from "@/lib/api";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";
import { signalWithTimeLimit } from "@/lib/timeLimit";
import { hasFailedEveryQuickTry, TemporaryFailure } from "@/lib/tryAgain";

import { type LoggedInUser, loadLoggedInUser, PROFILE_NOT_LOADED } from "./loggedInUserRequests";

export type LoggedInUserState =
  | { kind: "loading" }
  | { kind: "reconnecting" }
  | { kind: "noConnection" }
  | { kind: "loaded"; user: LoggedInUser }
  | { kind: "loggedOut" }
  | { kind: "failed"; message: string };

const LOADING: LoggedInUserState = { kind: "loading" };
const RECONNECTING: LoggedInUserState = { kind: "reconnecting" };
const NO_CONNECTION: LoggedInUserState = { kind: "noConnection" };
const FAILED: LoggedInUserState = { kind: "failed", message: PROFILE_NOT_LOADED };
const LOGGED_IN_USER = "loggedInUser";
const ONE_TRY_TIME_LIMIT_MS = 10_000;

export function useLoggedInUser() {
  const freshKey = useFreshKeyWhenPageHidden();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [LOGGED_IN_USER, freshKey],
    queryFn: ({ signal }) => loadUntilFinalAnswer(signal),
  });
  const showChangedUser = useCallback(
    (user: LoggedInUser) =>
      queryClient.setQueryData<LoggedInUserState>([LOGGED_IN_USER, freshKey], (current) =>
        stateWithChangedUser(current, user),
      ),
    [queryClient, freshKey],
  );

  return { state: stateOf(query), showChangedUser };
}

async function loadUntilFinalAnswer(signal: AbortSignal): Promise<LoggedInUserState> {
  const answer = await loadLoggedInUser(api, signalWithTimeLimit(signal, ONE_TRY_TIME_LIMIT_MS));
  if (answer.kind === "temporaryFailure") {
    throw new TemporaryFailure("Loading the logged-in user failed for now; trying again.");
  }
  return answer;
}

function stateOf(query: UseQueryResult<LoggedInUserState>): LoggedInUserState {
  if (query.data !== undefined) return query.data;
  if (query.isError) return FAILED;
  if (query.isPaused || hasFailedEveryQuickTry(query.failureCount)) return NO_CONNECTION;
  return query.failureCount > 0 ? RECONNECTING : LOADING;
}

function stateWithChangedUser(
  current: LoggedInUserState | undefined,
  user: LoggedInUser,
): LoggedInUserState | undefined {
  return current?.kind === "loaded" ? { kind: "loaded", user } : current;
}
