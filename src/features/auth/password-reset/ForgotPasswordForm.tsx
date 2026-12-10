"use client";

import { useMutation } from "@tanstack/react-query";
import { type FocusEvent, type FormEvent, useState } from "react";

import { MailIcon } from "@/components/icons";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";
import { api } from "@/lib/api";
import { checkEmail, focusInput } from "@/lib/fieldChecks";

import {
  checkTypedResetEmail,
  readResetEmail,
  RESET_EMAIL_INPUT_NAME,
  resetEmailErrorAfterEdit,
} from "./forgotPasswordChecks";
import { askForPasswordResetEmail } from "./passwordResetRequests";

export function ForgotPasswordForm({ onEmailSent }: { onEmailSent: () => void }) {
  const resetEmailRequest = useMutation({
    mutationFn: (email: string) => askForPasswordResetEmail(api, email),
  });
  const isAskingBackend = resetEmailRequest.isPending;
  const [emailError, setEmailError] = useState<string>();

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const email = readEmail(event.currentTarget);
    setEmailError((error) => resetEmailErrorAfterEdit(error, email));
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!isEmailInput(event.target)) return;
    const error = checkTypedResetEmail(readEmail(event.currentTarget));
    if (error) setEmailError(error);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isAskingBackend) return;
    const form = event.currentTarget;
    const email = readEmail(form);
    const error = checkEmail(email);
    if (error) showEmailError(form, error);
    else askForResetEmail(form, email);
  }

  function showEmailError(form: HTMLFormElement, error: string) {
    setEmailError(error);
    focusInput(form, RESET_EMAIL_INPUT_NAME);
  }

  function askForResetEmail(form: HTMLFormElement, email: string) {
    resetEmailRequest.mutate(email, {
      onSuccess: (result) => {
        if (result.ok) onEmailSent();
        else showEmailError(form, result.message);
      },
    });
  }

  return (
    <form noValidate onChange={handleChange} onBlur={handleBlur} onSubmit={handleSubmit}>
      <TextField
        label="E-Mail-Adresse"
        icon={MailIcon}
        type="email"
        name={RESET_EMAIL_INPUT_NAME}
        autoComplete="email"
        placeholder="beispielname@email.com"
        error={emailError}
      />
      <p className="text-muted mx-auto mt-[15px] max-w-[354px] text-center text-xl leading-[1.2]">
        Wir senden Ihnen eine E-Mail, über die Sie Ihr Passwort ändern können.
      </p>
      <div className="mt-10 flex justify-end">
        <button type="submit" disabled={isAskingBackend} className={primaryButton}>
          E-Mail senden
        </button>
      </div>
    </form>
  );
}

function readEmail(form: HTMLFormElement): string {
  return readResetEmail(new FormData(form));
}

function isEmailInput(target: EventTarget): boolean {
  return target instanceof HTMLInputElement && target.name === RESET_EMAIL_INPUT_NAME;
}
