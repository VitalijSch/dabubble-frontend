import { type QueryClient, useQuery, type UseQueryResult } from "@tanstack/react-query";

import { type Api, api } from "@/lib/api";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";
import { signalWithTimeLimit } from "@/lib/timeLimit";
import { hasFailedEveryQuickTry, TemporaryFailure } from "@/lib/tryAgain";

type Answer = { kind: string };
type TemporaryAnswer = { kind: "temporaryFailure" };
type WaitingState = { kind: "loading" } | { kind: "reconnecting" } | { kind: "noConnection" };
type FailedState = { kind: "failed"; message: string };

export type BackendLoadState<FinalAnswer> = FinalAnswer | WaitingState | FailedState;

type BackendLoad<FinalAnswer> = {
  name: string;
  load: (api: Api, signal: AbortSignal) => Promise<FinalAnswer | TemporaryAnswer>;
  failedMessage: string;
};

const ONE_TRY_TIME_LIMIT_MS = 10_000;

export function useBackendLoad<FinalAnswer extends Answer>({
  name,
  load,
  failedMessage,
}: BackendLoad<FinalAnswer>): BackendLoadState<FinalAnswer> {
  const freshKey = useFreshKeyWhenPageHidden();
  const query = useQuery({
    queryKey: [name, freshKey],
    queryFn: async ({ signal }) =>
      finalAnswerOf(await load(api, signalWithTimeLimit(signal, ONE_TRY_TIME_LIMIT_MS)), name),
  });

  if (query.data !== undefined) return query.data;
  return query.isError ? { kind: "failed", message: failedMessage } : waitingStateOf(query);
}

export async function reloadFromBackend(queryClient: QueryClient, name: string) {
  await queryClient.cancelQueries({ queryKey: [name] });
  return queryClient.invalidateQueries({ queryKey: [name] });
}

function finalAnswerOf<FinalAnswer extends Answer>(
  answer: FinalAnswer | TemporaryAnswer,
  name: string,
): FinalAnswer {
  if (isTemporary(answer)) {
    throw new TemporaryFailure(`Loading ${name} failed for now; trying again.`);
  }
  return answer;
}

function isTemporary(answer: Answer): answer is TemporaryAnswer {
  return answer.kind === "temporaryFailure";
}

function waitingStateOf(query: UseQueryResult): WaitingState {
  if (query.isPaused || hasFailedEveryQuickTry(query.failureCount)) return { kind: "noConnection" };
  return { kind: query.failureCount > 0 ? "reconnecting" : "loading" };
}
