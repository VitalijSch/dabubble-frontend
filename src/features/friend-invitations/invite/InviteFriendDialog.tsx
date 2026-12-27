import { type Ref, useId, useState } from "react";

import { PopupTitle } from "@/components/PopupTitle";
import { useCloseOnClickBeside } from "@/components/useCloseOnClickBeside";

import { InviteFriendForm } from "./InviteFriendForm";

const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

type InviteFriendDialogProps = {
  ref: Ref<HTMLDialogElement>;
  emailFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
  onBecameFriends: () => void;
};

export function InviteFriendDialog({
  ref,
  emailFieldRef,
  onClose,
  onBecameFriends,
}: InviteFriendDialogProps) {
  const titleId = useId();
  const clickBesideCloses = useCloseOnClickBeside(onClose);
  const [timesClosed, setTimesClosed] = useState(0);

  function startFreshForm() {
    setTimesClosed((count) => count + 1);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={startFreshForm}
      {...clickBesideCloses}
      className="m-auto w-[500px] max-w-[calc(100vw-32px)] rounded-[30px] bg-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-[30px] px-6 py-8 sm:px-10 sm:py-[45px]">
        <PopupTitle title="Freund einladen" titleId={titleId} onClose={onClose} />
        <p className="text-lg leading-[1.3] text-black">{HELP_TEXT}</p>
        <InviteFriendForm
          key={timesClosed}
          emailFieldRef={emailFieldRef}
          onBecameFriends={onBecameFriends}
        />
      </div>
    </dialog>
  );
}
