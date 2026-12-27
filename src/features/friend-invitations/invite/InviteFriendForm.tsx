import { useMutation } from "@tanstack/react-query";
import { type FormEvent, type Ref, useState } from "react";

import { MailIcon } from "@/components/icons";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";
import { api } from "@/lib/api";
import { focusInput } from "@/lib/fieldChecks";

import {
  checkFriendEmail,
  FRIEND_EMAIL_INPUT_NAME,
  friendEmailErrorAfterEdit,
  readFriendEmail,
} from "./inviteChecks";
import { type InvitationResult, sendInvitation } from "./invitationRequests";

type InviteFriendFormProps = {
  emailFieldRef: Ref<HTMLInputElement>;
  onInvitationSent: () => void;
  onBecameFriends: () => void;
};

export function InviteFriendForm({
  emailFieldRef,
  onInvitationSent,
  onBecameFriends,
}: InviteFriendFormProps) {
  const invitationRequest = useMutation({
    mutationFn: (email: string) => sendInvitation(api, email),
    onSuccess: (result) => {
      if (result.kind === "sent") onInvitationSent();
      if (result.kind === "nowFriends") onBecameFriends();
    },
  });
  const isSending = invitationRequest.isPending;
  const [emailError, setEmailError] = useState<string>();
  const [successNote, setSuccessNote] = useState<string>();

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const email = readFriendEmail(new FormData(event.currentTarget));
    setEmailError((error) => friendEmailErrorAfterEdit(error, email));
    setSuccessNote(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const email = readFriendEmail(new FormData(form));
    const error = checkFriendEmail(email);
    if (error) showEmailError(form, error);
    else invite(form, email);
  }

  function showEmailError(form: HTMLFormElement, error: string) {
    setEmailError(error);
    focusInput(form, FRIEND_EMAIL_INPUT_NAME);
  }

  function invite(form: HTMLFormElement, email: string) {
    setEmailError(undefined);
    setSuccessNote(undefined);
    invitationRequest.mutate(email, { onSuccess: (result) => showResult(form, result) });
  }

  function showResult(form: HTMLFormElement, result: InvitationResult) {
    switch (result.kind) {
      case "sent":
        return showSuccess(form, sentNoteFor(result.personName));
      case "nowFriends":
        return showSuccess(form, nowFriendsNoteFor(result.personName));
      case "emailRefused":
      case "notSent":
        return showEmailError(form, result.message);
    }
  }

  function showSuccess(form: HTMLFormElement, note: string) {
    form.reset();
    setSuccessNote(note);
  }

  return (
    <form
      noValidate
      onChange={handleChange}
      onSubmit={handleSubmit}
      className="flex flex-col gap-2"
    >
      <TextField
        ref={emailFieldRef}
        label="E-Mail-Adresse"
        icon={MailIcon}
        type="email"
        name={FRIEND_EMAIL_INPUT_NAME}
        placeholder="beispielname@email.com"
        error={emailError}
      />
      {successNote && <SuccessNote note={successNote} />}
      <button type="submit" disabled={isSending} className={`${primaryButton} self-end`}>
        Einladen
      </button>
    </form>
  );
}

function sentNoteFor(personName: string): string {
  return `Einladung an ${personName} gesendet.`;
}

function nowFriendsNoteFor(personName: string): string {
  return `${personName} hatte dich schon eingeladen. Ihr seid jetzt befreundet.`;
}

function SuccessNote({ note }: { note: string }) {
  return (
    <p role="status" className="text-purple-1 text-sm leading-[19px]">
      {note}
    </p>
  );
}
