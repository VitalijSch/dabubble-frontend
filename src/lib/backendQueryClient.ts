import { QueryClient } from "@tanstack/react-query";

import { mayTryAgain, pauseBeforeTryingAgain } from "./tryAgain";

const ANSWER_STAYS_FRESH_MS = 30_000;

export function createBackendQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: mayTryAgain,
        retryDelay: pauseBeforeTryingAgain,
        staleTime: ANSWER_STAYS_FRESH_MS,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
