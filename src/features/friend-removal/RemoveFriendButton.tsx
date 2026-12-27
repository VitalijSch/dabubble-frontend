"use client";

import { useRef } from "react";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { CloseIcon } from "@/components/icons";

import { type RemovableFriend, RemoveFriendDialog } from "./RemoveFriendDialog";

type RemoveFriendButtonProps = {
  friend: RemovableFriend;
  nameId: string;
  onRemoved: () => void;
};

export function RemoveFriendButton({ friend, nameId, onRemoved }: RemoveFriendButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openDialog() {
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function finishRemoval() {
    closeDialog();
    onRemoved();
  }

  return (
    <>
      <button
        type="button"
        aria-label="Freund entfernen"
        aria-describedby={nameId}
        onClick={openDialog}
        className={`hover:text-purple-1 focus-visible:outline-purple-1 relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
      >
        <CloseIcon className="relative size-5" />
      </button>
      <RemoveFriendDialog
        ref={dialogRef}
        friend={friend}
        onClose={closeDialog}
        onRemoved={finishRemoval}
      />
    </>
  );
}
