import type { ReactNode } from "react";

import { InvitationRow } from "../list/InvitationRow";
import type { Invitation } from "../list/invitationsAnswer";
import { LoadError } from "../list/LoadError";
import { useSentInvitations } from "./useSentInvitations";

export function SentInvitations() {
  const state = useSentInvitations();

  switch (state.kind) {
    case "loading":
    case "reconnecting":
    case "noConnection":
    case "loggedOut":
      return null;
    case "failed":
      return (
        <SentPart>
          <LoadError message={state.message} />
        </SentPart>
      );
    case "loaded":
      if (state.invitations.length === 0) return null;
      return (
        <SentPart>
          <SentInvitationList invitations={state.invitations} />
        </SentPart>
      );
  }
}

function SentPart({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-bold text-black">Gesendet</h3>
      {children}
    </section>
  );
}

function SentInvitationList({ invitations }: { invitations: Invitation[] }) {
  return (
    <ul aria-label="Gesendete Einladungen" className="flex flex-col gap-[13px]">
      {invitations.map((invitation) => (
        <li key={invitation.id}>
          <InvitationRow invitation={invitation} buttons={[]} isSending={false} />
        </li>
      ))}
    </ul>
  );
}
