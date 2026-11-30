"use client";

import { type FocusEvent, type FormEvent, useState } from "react";

import { focusInput } from "./fieldChecks";
import { GoogleIcon, MailIcon } from "./icons";
import {
  checkLoginDetails,
  checkLoginField,
  LOGIN_FIELDS,
  type LoginDetails,
  type LoginErrors,
  type LoginField,
  loginErrorsAfterEdit,
  loginFieldOfInputName,
  toLoginDetails,
} from "./loginChecks";
import { PasswordField } from "./PasswordField";
import { primaryButton, secondaryButton, textLink } from "./styles";
import { TextField } from "./TextField";

export function LoginForm() {
  const [errors, setErrors] = useState<LoginErrors>({});

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const field = fieldOf(event.target);
    const details = readForm(event.currentTarget);
    setErrors((errors) => loginErrorsAfterEdit(errors, field, details));
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    const field = fieldOf(event.target);
    if (!field) return;
    const error = checkLoginField(field, readForm(event.currentTarget)[field]);
    if (error) setErrors((errors) => ({ ...errors, [field]: error }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const errorsBeforeLogin = checkLoginDetails(readForm(form));
    setErrors(errorsBeforeLogin);
    focusFirstFieldWithError(form, errorsBeforeLogin);
  }

  return (
    <form noValidate onChange={handleChange} onBlur={handleBlur} onSubmit={handleSubmit}>
      <div className="flex flex-col gap-[15px]">
        <TextField
          label="E-Mail-Adresse"
          icon={MailIcon}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="beispielname@email.com"
          error={errors.email}
        />
        <PasswordField
          label="Passwort"
          name="password"
          autoComplete="current-password"
          placeholder="Passwort"
          error={errors.password}
        />
      </div>

      <ForgotPasswordButton />
      <OrDivider />
      <GoogleLoginButton />
      <LoginButtons />
    </form>
  );
}

function readForm(form: HTMLFormElement): LoginDetails {
  return toLoginDetails(new FormData(form));
}

function fieldOf(target: EventTarget): LoginField | undefined {
  return target instanceof HTMLInputElement ? loginFieldOfInputName(target.name) : undefined;
}

function focusFirstFieldWithError(form: HTMLFormElement, errors: LoginErrors) {
  const field = LOGIN_FIELDS.find((field) => errors[field]);
  if (field) focusInput(form, field);
}

function ForgotPasswordButton() {
  return (
    <div className="mt-[15px] flex justify-center">
      <button type="button" className={`${textLink} cursor-pointer px-[15px] py-[5px]`}>
        Passwort vergessen?
      </button>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="mt-[33px] flex h-[30px] items-center">
      <span className="bg-line h-px flex-1" />
      <span className="px-[15px] text-lg leading-[25px]">ODER</span>
      <span className="bg-line h-px flex-1" />
    </div>
  );
}

function GoogleLoginButton() {
  return (
    <button
      type="button"
      className="bg-surface text-purple-1 hover:border-purple-1 focus-visible:outline-purple-1 mt-[43px] flex h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-transparent px-4 text-lg leading-[1.2] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5 sm:px-8"
    >
      <GoogleIcon className="size-[38px] shrink-0" />
      Anmelden mit Google
    </button>
  );
}

function LoginButtons() {
  return (
    <div className="mt-[43px] flex flex-wrap justify-center gap-x-[30px] gap-y-[15px]">
      <button type="submit" className={primaryButton}>
        Anmelden
      </button>
      <button type="button" className={secondaryButton}>
        Gäste-Login
      </button>
    </div>
  );
}
