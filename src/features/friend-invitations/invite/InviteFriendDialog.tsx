import { type Ref, useState } from "react";

import { PopupDialog } from "@/components/PopupDialog";

import { InviteFriendForm } from "./InviteFriendForm";

const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

type InviteFriendDialogProps = {
  ref: Ref<HTMLDialogElement>;
  emailFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
  onInvitationSent: () => void;
  onBecameFriends: () => void;
};

export function InviteFriendDialog({
  ref,
  emailFieldRef,
  onClose,
  onInvitationSent,
  onBecameFriends,
}: InviteFriendDialogProps) {
  const [timesClosed, setTimesClosed] = useState(0);

  function startFreshForm() {
    setTimesClosed((count) => count + 1);
  }

  return (
    <PopupDialog ref={ref} title="Freund einladen" onClose={onClose} onClosed={startFreshForm}>
      <p className="text-lg leading-[1.3] text-black">{HELP_TEXT}</p>
      <InviteFriendForm
        key={timesClosed}
        emailFieldRef={emailFieldRef}
        onInvitationSent={onInvitationSent}
        onBecameFriends={onBecameFriends}
      />
    </PopupDialog>
  );
}
