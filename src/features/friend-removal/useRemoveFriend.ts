import { useMutation } from "@tanstack/react-query";

import { api } from "@/lib/api";

import { removeFriend } from "./friendRemovalRequests";

type RemoveFriendOptions = { friendId: number; onRemoved: () => void };

export function useRemoveFriend({ friendId, onRemoved }: RemoveFriendOptions) {
  const request = useMutation({
    mutationFn: () => removeFriend(api, friendId),
    onSuccess: (result) => {
      if (result.ok) onRemoved();
    },
  });

  function forgetProblem() {
    if (!request.isPending) request.reset();
  }

  return {
    remove: () => request.mutate(),
    forgetProblem,
    isSending: request.isPending,
    problem: request.data?.ok === false ? request.data.message : undefined,
  };
}
