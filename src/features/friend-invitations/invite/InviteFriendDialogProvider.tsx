"use client";

import { createContext, type ReactNode, use, useRef } from "react";

import { InviteFriendDialog } from "./InviteFriendDialog";

type OpenInviteFriendDialog = () => void;

const OpenInviteFriendDialogContext = createContext<OpenInviteFriendDialog | undefined>(undefined);

type InviteFriendDialogProviderProps = {
  children: ReactNode;
  onBecameFriends: () => void;
};

export function InviteFriendDialogProvider({
  children,
  onBecameFriends,
}: InviteFriendDialogProviderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailFieldRef = useRef<HTMLInputElement>(null);

  function openDialog() {
    dialogRef.current?.showModal();
    emailFieldRef.current?.focus();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <OpenInviteFriendDialogContext value={openDialog}>
      {children}
      <InviteFriendDialog
        ref={dialogRef}
        emailFieldRef={emailFieldRef}
        onClose={closeDialog}
        onBecameFriends={onBecameFriends}
      />
    </OpenInviteFriendDialogContext>
  );
}

export function useOpenInviteFriendDialog(): OpenInviteFriendDialog {
  const openDialog = use(OpenInviteFriendDialogContext);
  if (!openDialog)
    throw new Error(
      "useOpenInviteFriendDialog needs an <InviteFriendDialogProvider> (DirectMessagesMenu).",
    );
  return openDialog;
}
