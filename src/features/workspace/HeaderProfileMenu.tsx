"use client";

import { useQueryClient } from "@tanstack/react-query";

import { ProfileMenu } from "@/features/profile";

import { reloadFriends } from "./useFriends";

export function HeaderProfileMenu() {
  const queryClient = useQueryClient();
  return <ProfileMenu onProfileChanged={() => reloadFriends(queryClient)} />;
}
