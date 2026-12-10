import { useMutation } from "@tanstack/react-query";
import { type FormEvent, type Ref, useState } from "react";

import { MailIcon } from "@/components/icons";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";
import { api } from "@/lib/api";
import { focusInput } from "@/lib/fieldChecks";

import { checkFriendEmail, FRIEND_EMAIL_INPUT_NAME, readFriendEmail } from "./inviteChecks";
import { type InvitationResult, sendInvitation } from "./invitationRequests";

export function InviteFriendForm({ emailFieldRef }: { emailFieldRef: Ref<HTMLInputElement> }) {
  const invitationRequest = useMutation({
    mutationFn: (email: string) => sendInvitation(api, email),
  });
  const isSending = invitationRequest.isPending;
  const [emailError, setEmailError] = useState<string>();
  const [sentNote, setSentNote] = useState<string>();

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
    setSentNote(undefined);
    invitationRequest.mutate(email, { onSuccess: (result) => showResult(form, result) });
  }

  function showResult(form: HTMLFormElement, result: InvitationResult) {
    switch (result.kind) {
      case "sent":
        return showSent(form, result.personName);
      case "emailRefused":
      case "notSent":
        return showEmailError(form, result.message);
    }
  }

  function showSent(form: HTMLFormElement, personName: string) {
    form.reset();
    setSentNote(`Einladung an ${personName} gesendet.`);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-2">
      <TextField
        ref={emailFieldRef}
        label="E-Mail-Adresse"
        icon={MailIcon}
        type="email"
        name={FRIEND_EMAIL_INPUT_NAME}
        placeholder="beispielname@email.com"
        error={emailError}
      />
      {sentNote && <SentNote note={sentNote} />}
      <button type="submit" disabled={isSending} className={`${primaryButton} self-end`}>
        Einladen
      </button>
    </form>
  );
}

function SentNote({ note }: { note: string }) {
  return (
    <p role="status" className="text-purple-1 text-sm leading-[19px]">
      {note}
    </p>
  );
}
