"use client";

import { useRef } from "react";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddIcon } from "@/components/icons";

import { InviteFriendDialog } from "./InviteFriendDialog";

export function InviteFriendButton() {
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
    <>
      <button
        type="button"
        aria-label="Freund einladen"
        onClick={openDialog}
        className={`hover:text-purple-1 focus-visible:outline-purple-1 relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
      >
        <AddIcon className="relative size-6" />
      </button>
      <InviteFriendDialog ref={dialogRef} emailFieldRef={emailFieldRef} onClose={closeDialog} />
    </>
  );
}
