"use client";

import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { reloadInvitations } from "@/features/friend-invitations";
import { isNotLoggedInClose, notificationsUrl } from "@/lib/api";
import { keepWebSocketOpen } from "@/lib/webSocket";

import { type LiveEvent, liveEventOf } from "./liveEvents";
import { reloadFriendsAndInvitations } from "./reloadFriendsAndInvitations";
import { reloadFriends } from "./useFriends";

type HandleEvent = (queryClient: QueryClient) => void;

const HANDLE_EVENT: Record<LiveEvent["kind"], HandleEvent> = {
  friendOnline: reloadFriends,
  friendOffline: reloadFriends,
  friendshipEnded: reloadFriends,
  invitationSent: reloadInvitations,
  invitationAccepted: reloadFriendsAndInvitations,
  invitationRemoved: reloadInvitations,
  unknown: ignoreEvent,
};

export function LiveUpdates() {
  useLiveUpdates();
  return null;
}

function useLiveUpdates() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const connection = keepWebSocketOpen(notificationsUrl(), {
      onConnect: () => reloadFriendsAndInvitations(queryClient),
      onMessage: (message) => HANDLE_EVENT[liveEventOf(message).kind](queryClient),
      onClose: (code) => {
        if (isNotLoggedInClose(code)) void startOverAsLoggedInUser(queryClient);
      },
      isFinalClose: isNotLoggedInClose,
    });
    return () => connection.close();
  }, [queryClient]);
}

function startOverAsLoggedInUser(queryClient: QueryClient) {
  return queryClient.resetQueries();
}

function ignoreEvent() {}
