import { type FormEvent, type Ref, useState } from "react";

import { MailIcon } from "@/components/icons";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";
import { focusInput } from "@/lib/fieldChecks";

import { checkFriendEmail, FRIEND_EMAIL_INPUT_NAME, readFriendEmail } from "./inviteChecks";

export function InviteFriendForm({ emailFieldRef }: { emailFieldRef: Ref<HTMLInputElement> }) {
  const [emailError, setEmailError] = useState<string>();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = checkFriendEmail(readFriendEmail(new FormData(form)));
    setEmailError(error);
    if (error) focusInput(form, FRIEND_EMAIL_INPUT_NAME);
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
      <button type="submit" className={`${primaryButton} self-end`}>
        Einladen
      </button>
    </form>
  );
}
