import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";

import { acceptInvitation } from "./invitationReplies";
import { reloadReceivedInvitations } from "./useReceivedInvitations";

type ReplyOptions = { invitationId: number; onBecameFriends: () => void };

export function useReplyToInvitation({ invitationId, onBecameFriends }: ReplyOptions) {
  const queryClient = useQueryClient();
  const acceptance = useMutation({
    mutationFn: () => acceptInvitation(api, invitationId),
    onSuccess: async (result) => {
      if (result.kind !== "delivered") return;
      onBecameFriends();
      await reloadReceivedInvitations(queryClient);
    },
  });

  return {
    accept: () => acceptance.mutate(),
    isSending: acceptance.isPending,
    result: acceptance.data,
  };
}
