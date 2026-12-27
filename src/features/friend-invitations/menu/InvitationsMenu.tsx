"use client";

import { useRef } from "react";

import { ReceivedInvitations } from "../received/ReceivedInvitations";
import { useReceivedInvitations } from "../received/useReceivedInvitations";
import { SentInvitations } from "../sent/SentInvitations";
import { InvitationsButton } from "./InvitationsButton";
import { InvitationsPopover } from "./InvitationsPopover";
import { invitationsIconLook } from "./invitationsIconLook";

export function InvitationsMenu({ onBecameFriends }: { onBecameFriends: () => void }) {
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
        <ReceivedInvitations state={state} onBecameFriends={onBecameFriends} />
        <SentInvitations />
      </InvitationsPopover>
    </>
  );
}
