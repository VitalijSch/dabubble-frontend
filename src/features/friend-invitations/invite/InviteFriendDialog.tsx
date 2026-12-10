import { type FormEvent, type Ref, useId } from "react";

import { MailIcon } from "@/components/icons";
import { PopupTitle } from "@/components/PopupTitle";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";

import { useCloseOnClickBeside } from "./useCloseOnClickBeside";

const HELP_TEXT =
  "Gib die E-Mail-Adresse ein, mit der sich dein Freund bei DABubble angemeldet hat.";

type InviteFriendDialogProps = {
  ref: Ref<HTMLDialogElement>;
  emailFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
};

export function InviteFriendDialog({ ref, emailFieldRef, onClose }: InviteFriendDialogProps) {
  const titleId = useId();
  const clickBesideCloses = useCloseOnClickBeside(onClose);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...clickBesideCloses}
      className="m-auto w-[500px] max-w-[calc(100vw-32px)] rounded-[30px] bg-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-[30px] px-6 py-8 sm:px-10 sm:py-[45px]">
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
      </div>
    </dialog>
  );
}

function keepDialogOpen(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}
