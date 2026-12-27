import { smallSecondaryButton } from "@/components/styles";

import { InvitationRow } from "../list/InvitationRow";
import type { Invitation } from "../list/invitationsAnswer";
import { useWithdrawInvitation } from "./useWithdrawInvitation";

export function SentInvitationRow({ invitation }: { invitation: Invitation }) {
  const { withdraw, isSending, problem } = useWithdrawInvitation(invitation.id);
  const withdrawButton = { label: "Zurückziehen", look: smallSecondaryButton, onClick: withdraw };

  return (
    <InvitationRow
      invitation={invitation}
      buttons={[withdrawButton]}
      isSending={isSending}
      problem={problem}
    />
  );
}
