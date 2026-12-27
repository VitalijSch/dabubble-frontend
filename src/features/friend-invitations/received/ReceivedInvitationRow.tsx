import { smallPrimaryButton, smallSecondaryButton } from "@/components/styles";

import { InvitationRow } from "../list/InvitationRow";
import type { Invitation } from "../list/invitationsAnswer";
import { useReplyToInvitation } from "./useReplyToInvitation";

type ReceivedInvitationRowProps = { invitation: Invitation; onBecameFriends: () => void };

export function ReceivedInvitationRow({ invitation, onBecameFriends }: ReceivedInvitationRowProps) {
  const reply = useReplyToInvitation({ invitationId: invitation.id, onBecameFriends });
  const isGone = reply.result?.kind === "gone";
  const problem = reply.result?.kind === "delivered" ? undefined : reply.result?.message;
  const replyButtons = [
    { label: "Annehmen", look: smallPrimaryButton, onClick: reply.accept },
    { label: "Ablehnen", look: smallSecondaryButton, onClick: reply.decline },
  ];

  return (
    <InvitationRow
      invitation={invitation}
      buttons={isGone ? [] : replyButtons}
      isSending={reply.isSending}
      problem={problem}
    />
  );
}
