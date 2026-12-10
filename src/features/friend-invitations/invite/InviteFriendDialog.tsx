import { type FormEvent, type Ref, useId } from "react";

import { MailIcon } from "@/components/icons";
import { PopupTitle } from "@/components/PopupTitle";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";

const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

type InviteFriendDialogProps = {
  ref: Ref<HTMLDialogElement>;
  emailFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
};

export function InviteFriendDialog({ ref, emailFieldRef, onClose }: InviteFriendDialogProps) {
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto w-[500px] max-w-[calc(100vw-32px)] flex-col gap-[30px] rounded-[30px] bg-white px-6 py-8 shadow-[0_6px_10px_rgba(0,0,0,0.2)] backdrop:bg-black/40 open:flex sm:px-10 sm:py-[45px]"
    >
      <PopupTitle title="Freund einladen" titleId={titleId} onClose={onClose} />
      <p className="text-lg leading-[1.3] text-black">{HELP_TEXT}</p>
      <form onSubmit={keepDialogOpen} className="flex flex-col gap-2">
        <TextField
          ref={emailFieldRef}
          label="E-Mail-Adresse"
          icon={MailIcon}
          type="email"
          placeholder="beispielname@email.com"
        />
        <button type="submit" className={`${primaryButton} self-end`}>
          Einladen
        </button>
      </form>
    </dialog>
  );
}

function keepDialogOpen(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}
