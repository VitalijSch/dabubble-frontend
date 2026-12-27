import { NO_CONNECTION_NOTICE, RECONNECTING_NOTICE } from "@/lib/tryAgain";

import { ReceivedInvitationList } from "./ReceivedInvitationList";
import type { useReceivedInvitations } from "./useReceivedInvitations";

const LOADING_NOTICE = "Einladungen werden geladen…";
const NO_INVITATIONS = "Du hast keine offenen Einladungen.";

type InvitationsPopoverContentProps = {
  state: ReturnType<typeof useReceivedInvitations>;
  onBecameFriends: () => void;
};

export function InvitationsPopoverContent({
  state,
  onBecameFriends,
}: InvitationsPopoverContentProps) {
  switch (state.kind) {
    case "loading":
      return <Notice message={LOADING_NOTICE} />;
    case "reconnecting":
      return <Notice message={RECONNECTING_NOTICE} />;
    case "noConnection":
      return <Notice message={NO_CONNECTION_NOTICE} />;
    case "failed":
      return <LoadError message={state.message} />;
    case "loggedOut":
      return null;
    case "loaded":
      if (state.invitations.length === 0) return <Notice message={NO_INVITATIONS} />;
      return (
        <ReceivedInvitationList invitations={state.invitations} onBecameFriends={onBecameFriends} />
      );
  }
}

function Notice({ message }: { message: string }) {
  return (
    <p role="status" className="text-muted">
      {message}
    </p>
  );
}

function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error">
      {message}
    </p>
  );
}
