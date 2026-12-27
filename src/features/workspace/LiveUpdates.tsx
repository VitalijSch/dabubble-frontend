"use client";

import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { reloadReceivedInvitations } from "@/features/friend-invitations";
import { isNotLoggedInClose, notificationsUrl } from "@/lib/api";
import { keepWebSocketOpen } from "@/lib/webSocket";

import { type LiveEvent, liveEventOf } from "./liveEvents";
import { reloadFriends } from "./useFriends";

type HandleEvent = (queryClient: QueryClient) => void;

const HANDLE_EVENT: Record<LiveEvent["kind"], HandleEvent> = {
  friendOnline: reloadFriends,
  friendOffline: reloadFriends,
  friendshipEnded: reloadFriends,
  invitationSent: reloadReceivedInvitations,
  invitationAccepted: reloadFriendsAndInvitations,
  invitationRemoved: reloadReceivedInvitations,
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
      isFinalClose: isNotLoggedInClose,
    });
    return () => connection.close();
  }, [queryClient]);
}

function reloadFriendsAndInvitations(queryClient: QueryClient) {
  return Promise.all([reloadFriends(queryClient), reloadReceivedInvitations(queryClient)]);
}

function ignoreEvent() {}
