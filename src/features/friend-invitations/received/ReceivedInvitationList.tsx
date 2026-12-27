import type { ReceivedInvitation } from "./receivedInvitationRequests";
import { ReceivedInvitationRow } from "./ReceivedInvitationRow";

export function ReceivedInvitationList({ invitations }: { invitations: ReceivedInvitation[] }) {
  return (
    <ul aria-label="Einladungen" className="flex flex-col gap-[13px] pl-[45px]">
      {invitations.map((invitation) => (
        <li key={invitation.id}>
          <ReceivedInvitationRow invitation={invitation} />
        </li>
      ))}
    </ul>
  );
}
