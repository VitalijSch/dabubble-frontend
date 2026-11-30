"use client";

import { useRouter } from "next/navigation";
import { type FocusEvent, type FormEvent, useState, useTransition } from "react";

import { api } from "@/lib/api";

import { focusInput, hasErrors } from "./fieldChecks";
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
import { rememberLoggedIn } from "./loggedInCookie";
import { logIn } from "./loginRequests";
import { PasswordField } from "./PasswordField";
import { HOME_PATH } from "./routing";
import { primaryButton, secondaryButton, textLink } from "./styles";
import { TextField } from "./TextField";

export function LoginForm() {
  const router = useRouter();
  const [isAskingBackend, startTransition] = useTransition();
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string>();
  const shownErrors = errorsShownOnFields(errors, formError);

  function handleChange(event: FormEvent<HTMLFormElement>) {
    setFormError(undefined);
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
    if (isAskingBackend) return;
    const form = event.currentTarget;
    const details = readForm(form);
    const errorsBeforeLogin = checkLoginDetails(details);
    if (hasErrors(errorsBeforeLogin)) showErrors(form, errorsBeforeLogin);
    else logInThenOpenApp(form, details);
  }

  function showErrors(form: HTMLFormElement, fieldErrors: LoginErrors, message?: string) {
    setErrors(fieldErrors);
    setFormError(message);
    focusFirstFieldWithError(form, errorsShownOnFields(fieldErrors, message));
  }

  function logInThenOpenApp(form: HTMLFormElement, details: LoginDetails) {
    startTransition(async () => {
      const result = await logIn(api, details);
      startTransition(() => {
        if (result.ok) openApp();
        else showErrors(form, result.fieldErrors, result.formError);
      });
    });
  }

  function openApp() {
    rememberLoggedIn();
    router.replace(HOME_PATH);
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
          error={shownErrors.email}
        />
        <PasswordField
          label="Passwort"
          name="password"
          autoComplete="current-password"
          placeholder="Passwort"
          error={shownErrors.password}
        />
      </div>

      <ForgotPasswordButton />
      <OrDivider />
      <GoogleLoginButton />
      <LoginButtons isLoggingIn={isAskingBackend} />
    </form>
  );
}

function errorsShownOnFields(errors: LoginErrors, formError: string | undefined): LoginErrors {
  return { ...errors, password: errors.password ?? formError };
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

function LoginButtons({ isLoggingIn }: { isLoggingIn: boolean }) {
  return (
    <div className="mt-[43px] flex flex-wrap justify-center gap-x-[30px] gap-y-[15px]">
      <button type="submit" disabled={isLoggingIn} className={primaryButton}>
        Anmelden
      </button>
      <button type="button" className={secondaryButton}>
        Gäste-Login
      </button>
    </div>
  );
}
