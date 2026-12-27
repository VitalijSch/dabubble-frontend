import type { QueryClient } from "@tanstack/react-query";

import { reloadReceivedInvitations } from "@/features/friend-invitations";

import { reloadFriends } from "./useFriends";

export function reloadFriendsAndInvitations(queryClient: QueryClient) {
  return Promise.all([reloadFriends(queryClient), reloadReceivedInvitations(queryClient)]);
}
