"use client";

import { useQueryClient } from "@tanstack/react-query";

import { ReceivedInvitationsMenu } from "@/features/friend-invitations";

import { reloadFriends } from "./useFriends";

export function HeaderInvitationsMenu() {
  const queryClient = useQueryClient();
  return <ReceivedInvitationsMenu onBecameFriends={() => reloadFriends(queryClient)} />;
}
