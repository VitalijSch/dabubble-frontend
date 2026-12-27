import type { Invitation } from "../list/invitationsAnswer";
import { ReceivedInvitationRow } from "./ReceivedInvitationRow";

type ReceivedInvitationListProps = {
  invitations: Invitation[];
  onBecameFriends: () => void;
};

export function ReceivedInvitationList({
  invitations,
  onBecameFriends,
}: ReceivedInvitationListProps) {
  return (
    <ul aria-label="Erhaltene Einladungen" className="flex flex-col gap-[13px]">
      {invitations.map((invitation) => (
        <li key={invitation.id}>
          <ReceivedInvitationRow invitation={invitation} onBecameFriends={onBecameFriends} />
        </li>
      ))}
    </ul>
  );
}
