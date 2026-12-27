import type { QueryClient } from "@tanstack/react-query";

import { reloadFromBackend, useBackendLoad } from "@/lib/backendLoad";

import { INVITATIONS_NOT_LOADED, loadReceivedInvitations } from "./receivedInvitationRequests";

const RECEIVED_INVITATIONS = "receivedInvitations";

export type ReceivedInvitationsState = ReturnType<typeof useReceivedInvitations>;

export function useReceivedInvitations() {
  return useBackendLoad({
    name: RECEIVED_INVITATIONS,
    load: loadReceivedInvitations,
    failedMessage: INVITATIONS_NOT_LOADED,
  });
}

export function reloadReceivedInvitations(queryClient: QueryClient) {
  return reloadFromBackend(queryClient, RECEIVED_INVITATIONS);
}
