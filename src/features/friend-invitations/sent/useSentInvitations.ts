import type { QueryClient } from "@tanstack/react-query";

import { reloadFromBackend, useBackendLoad } from "@/lib/backendLoad";

import { loadSentInvitations, SENT_INVITATIONS_NOT_LOADED } from "./sentInvitationRequests";

const SENT_INVITATIONS = "sentInvitations";

export type SentInvitationsState = ReturnType<typeof useSentInvitations>;

export function useSentInvitations() {
  return useBackendLoad({
    name: SENT_INVITATIONS,
    load: loadSentInvitations,
    failedMessage: SENT_INVITATIONS_NOT_LOADED,
  });
}

export function reloadSentInvitations(queryClient: QueryClient) {
  return reloadFromBackend(queryClient, SENT_INVITATIONS);
}
