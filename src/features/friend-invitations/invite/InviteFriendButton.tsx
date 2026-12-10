"use client";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddIcon } from "@/components/icons";

import { useOpenInviteFriendDialog } from "./InviteFriendDialogProvider";

export function InviteFriendButton() {
  const openDialog = useOpenInviteFriendDialog();

  return (
    <button
      type="button"
      aria-label="Freund einladen"
      onClick={openDialog}
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <AddIcon className="relative size-6" />
    </button>
  );
}
