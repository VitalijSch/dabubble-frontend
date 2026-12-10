"use client";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddCircleIcon } from "@/components/icons";

import { useOpenInviteFriendDialog } from "./InviteFriendDialogProvider";

export function InviteFriendRow() {
  const openDialog = useOpenInviteFriendDialog();

  return (
    <button
      type="button"
      onClick={openDialog}
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative ml-[35px] flex h-[33px] w-fit cursor-pointer items-center gap-2.5 rounded-full px-2.5 text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <AddCircleIcon className="relative size-6 shrink-0" />
      <span className="relative">Freund einladen</span>
    </button>
  );
}
