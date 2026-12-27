import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { isRequestOnItsWay } from "@/lib/requestOnItsWay";

import { removeFriend } from "./friendRemovalRequests";

type RemoveFriendOptions = { friendId: number; onRemoved: () => void };

export function useRemoveFriend({ friendId, onRemoved }: RemoveFriendOptions) {
  const queryClient = useQueryClient();
  const removalKey = ["removeFriend", friendId];
  const request = useMutation({
    mutationKey: removalKey,
    mutationFn: () => removeFriend(api, friendId),
    onSuccess: (result) => {
      if (result.ok) onRemoved();
    },
  });

  function removeOnce() {
    if (!isOnItsWay()) request.mutate();
  }

  function forgetProblem() {
    if (!isOnItsWay()) request.reset();
  }

  function isOnItsWay() {
    return isRequestOnItsWay(queryClient, removalKey);
  }

  return {
    remove: removeOnce,
    forgetProblem,
    isSending: request.isPending,
    problem: request.data?.ok === false ? request.data.message : undefined,
  };
}
