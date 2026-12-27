import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { isRequestOnItsWay } from "@/lib/requestOnItsWay";

import { withdrawInvitation } from "./invitationWithdrawal";
import { reloadSentInvitations } from "./useSentInvitations";

export function useWithdrawInvitation(invitationId: number) {
  const queryClient = useQueryClient();
  const withdrawalKey = ["withdrawInvitation", invitationId];
  const request = useMutation({
    mutationKey: withdrawalKey,
    mutationFn: () => withdrawInvitation(api, invitationId),
    onSuccess: async (result) => {
      if (result.ok) await reloadSentInvitations(queryClient);
    },
  });

  function withdrawOnce() {
    if (!isRequestOnItsWay(queryClient, withdrawalKey)) request.mutate();
  }

  return {
    withdraw: withdrawOnce,
    isSending: request.isPending,
    problem: request.data?.ok === false ? request.data.message : undefined,
  };
}
