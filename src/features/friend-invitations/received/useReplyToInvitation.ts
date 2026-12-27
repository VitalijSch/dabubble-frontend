import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";

import { acceptInvitation, declineInvitation } from "./invitationReplies";
import { reloadReceivedInvitations } from "./useReceivedInvitations";

type ReplyOptions = { invitationId: number; onBecameFriends: () => void };

const SEND_REPLY = { accept: acceptInvitation, decline: declineInvitation } as const;

export function useReplyToInvitation({ invitationId, onBecameFriends }: ReplyOptions) {
  const queryClient = useQueryClient();
  const request = useMutation({
    mutationFn: (reply: keyof typeof SEND_REPLY) => SEND_REPLY[reply](api, invitationId),
    onSuccess: async (result, reply) => {
      if (result.kind !== "delivered") return;
      if (reply === "accept") onBecameFriends();
      await reloadReceivedInvitations(queryClient);
    },
  });

  return {
    accept: () => request.mutate("accept"),
    decline: () => request.mutate("decline"),
    isSending: request.isPending,
    result: request.data,
  };
}
