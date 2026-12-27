"use client";

import { MailIcon } from "@/components/icons";
import {
  type ReceivedInvitation,
  ReceivedInvitationList,
  useReceivedInvitations,
} from "@/features/friend-invitations";

import { MenuSection } from "./MenuSection";

const TITLE = "Einladungen";

export function InvitationsMenu() {
  const state = useReceivedInvitations();

  switch (state.kind) {
    case "loaded":
      return <LoadedInvitations invitations={state.invitations} />;
    case "failed":
      return <InvitationsError message={state.message} />;
    case "loading":
    case "reconnecting":
    case "noConnection":
    case "loggedOut":
      return null;
  }
}

function LoadedInvitations({ invitations }: { invitations: ReceivedInvitation[] }) {
  if (invitations.length === 0) return null;
  return (
    <MenuSection title={`${TITLE} (${invitations.length})`} icon={<InvitationsIcon />}>
      <ReceivedInvitationList invitations={invitations} />
    </MenuSection>
  );
}

function InvitationsError({ message }: { message: string }) {
  return (
    <MenuSection title={TITLE} icon={<InvitationsIcon />}>
      <p role="alert" className="text-error pl-[45px] text-sm">
        {message}
      </p>
    </MenuSection>
  );
}

function InvitationsIcon() {
  return <MailIcon className="size-6 shrink-0" />;
}
