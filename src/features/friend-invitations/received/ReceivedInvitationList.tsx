import type { ReceivedInvitation } from "./receivedInvitationRequests";
import { ReceivedInvitationRow } from "./ReceivedInvitationRow";

type ReceivedInvitationListProps = {
  invitations: ReceivedInvitation[];
  onBecameFriends: () => void;
};

export function ReceivedInvitationList({
  invitations,
  onBecameFriends,
}: ReceivedInvitationListProps) {
  return (
    <ul aria-label="Einladungen" className="flex flex-col gap-[13px] pl-[45px]">
      {invitations.map((invitation) => (
        <li key={invitation.id}>
          <ReceivedInvitationRow invitation={invitation} onBecameFriends={onBecameFriends} />
        </li>
      ))}
    </ul>
  );
}
