"use client";

import { type FocusEvent, type FormEvent, useState } from "react";

import { focusInput } from "./fieldChecks";
import {
  checkResetEmail,
  checkTypedResetEmail,
  readResetEmail,
  RESET_EMAIL_INPUT_NAME,
  resetEmailErrorAfterEdit,
} from "./forgotPasswordChecks";
import { MailIcon } from "./icons";
import { primaryButton } from "./styles";
import { TextField } from "./TextField";

export function ForgotPasswordForm() {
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
    const form = event.currentTarget;
    const error = checkResetEmail(readEmail(form));
    if (error) showEmailError(form, error);
  }

  function showEmailError(form: HTMLFormElement, error: string) {
    setEmailError(error);
    focusInput(form, RESET_EMAIL_INPUT_NAME);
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
        <button type="submit" className={primaryButton}>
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
