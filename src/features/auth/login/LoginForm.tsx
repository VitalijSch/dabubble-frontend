"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type FocusEvent, type FormEvent, type MouseEvent, useState } from "react";

import { MailIcon } from "@/components/icons";
import { TextField } from "@/components/TextField";
import { api } from "@/lib/api";
import { focusInput, hasErrors } from "@/lib/fieldChecks";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";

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
import { ForgotPasswordLink, GoogleLoginLink, LoginButtons, OrDivider } from "./LoginFormButtons";
import { logIn, logInAsGuest } from "./loginRequests";
import { openApp } from "../session/openApp";
import { PasswordField } from "../form/PasswordField";

export function LoginForm() {
  const freshFormKey = useFreshKeyWhenPageHidden();
  return <LoginFormFields key={freshFormKey} />;
}

function LoginFormFields() {
  const router = useRouter();
  const logInRequest = useMutation({ mutationFn: (details: LoginDetails) => logIn(api, details) });
  const guestLoginRequest = useMutation({ mutationFn: () => logInAsGuest(api) });
  const isOpeningApp = logInRequest.data?.ok === true || guestLoginRequest.data?.ok === true;
  const isAskingBackend = logInRequest.isPending || guestLoginRequest.isPending || isOpeningApp;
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
    logInRequest.mutate(details, {
      onSuccess: (result) => {
        if (result.ok) openApp(router, "member");
        else showErrors(form, result.fieldErrors, result.formError);
      },
    });
  }

  function handleGuestLogin(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (isAskingBackend || !form) return;
    logInAsGuestThenOpenApp(form);
  }

  function logInAsGuestThenOpenApp(form: HTMLFormElement) {
    guestLoginRequest.mutate(undefined, {
      onSuccess: (result) => {
        if (result.ok) openApp(router, "guest");
        else showErrors(form, {}, result.message);
      },
    });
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

      <ForgotPasswordLink />
      <OrDivider />
      <GoogleLoginLink />
      <LoginButtons isLoggingIn={isAskingBackend} onGuestLogin={handleGuestLogin} />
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
