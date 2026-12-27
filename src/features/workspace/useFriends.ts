import type { QueryClient } from "@tanstack/react-query";

import { reloadFromBackend, useBackendLoad } from "@/lib/backendLoad";

import { FRIENDS_NOT_LOADED, loadFriends } from "./friendRequests";

const FRIENDS = "friends";

export function useFriends() {
  return useBackendLoad({ name: FRIENDS, load: loadFriends, failedMessage: FRIENDS_NOT_LOADED });
}

export function reloadFriends(queryClient: QueryClient) {
  return reloadFromBackend(queryClient, FRIENDS);
}
