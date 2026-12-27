"use client";

import { useRef } from "react";

import { InvitationsButton } from "./InvitationsButton";
import { InvitationsPopover } from "./InvitationsPopover";
import { InvitationsPopoverContent } from "./InvitationsPopoverContent";
import { invitationsIconLook } from "./invitationsIconLook";
import { useReceivedInvitations } from "./useReceivedInvitations";

export function ReceivedInvitationsMenu({ onBecameFriends }: { onBecameFriends: () => void }) {
  const popoverRef = useRef<HTMLDialogElement>(null);
  const state = useReceivedInvitations();

  function openPopover() {
    popoverRef.current?.showModal();
  }

  function closePopover() {
    popoverRef.current?.close();
  }

  return (
    <>
      <InvitationsButton {...invitationsIconLook(state)} onClick={openPopover} />
      <InvitationsPopover ref={popoverRef} onClose={closePopover}>
        <InvitationsPopoverContent state={state} onBecameFriends={onBecameFriends} />
      </InvitationsPopover>
    </>
  );
}
