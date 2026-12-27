import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { isRequestOnItsWay } from "@/lib/requestOnItsWay";

import { acceptInvitation, declineInvitation } from "./invitationReplies";
import { reloadReceivedInvitations } from "./useReceivedInvitations";

type ReplyOptions = { invitationId: number; onBecameFriends: () => void };

const SEND_REPLY = { accept: acceptInvitation, decline: declineInvitation } as const;

type Reply = keyof typeof SEND_REPLY;

export function useReplyToInvitation({ invitationId, onBecameFriends }: ReplyOptions) {
  const queryClient = useQueryClient();
  const replyKey = ["replyToInvitation", invitationId];
  const request = useMutation({
    mutationKey: replyKey,
    mutationFn: (reply: Reply) => SEND_REPLY[reply](api, invitationId),
    onSuccess: async (result, reply) => {
      if (result.kind !== "delivered") return;
      if (reply === "accept") onBecameFriends();
      await reloadReceivedInvitations(queryClient);
    },
  });

  function replyOnce(reply: Reply) {
    if (!isRequestOnItsWay(queryClient, replyKey)) request.mutate(reply);
  }

  return {
    accept: () => replyOnce("accept"),
    decline: () => replyOnce("decline"),
    isSending: request.isPending,
    result: request.data,
  };
}
