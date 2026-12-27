import type { QueryClient } from "@tanstack/react-query";

import { reloadReceivedInvitations } from "../received/useReceivedInvitations";
import { reloadSentInvitations } from "../sent/useSentInvitations";

export function reloadInvitations(queryClient: QueryClient) {
  return Promise.all([reloadReceivedInvitations(queryClient), reloadSentInvitations(queryClient)]);
}
