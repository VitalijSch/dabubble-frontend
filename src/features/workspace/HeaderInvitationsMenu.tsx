"use client";

import { useQueryClient } from "@tanstack/react-query";

import { InvitationsMenu } from "@/features/friend-invitations";

import { reloadFriends } from "./useFriends";

export function HeaderInvitationsMenu() {
  const queryClient = useQueryClient();
  return <InvitationsMenu onBecameFriends={() => reloadFriends(queryClient)} />;
}
