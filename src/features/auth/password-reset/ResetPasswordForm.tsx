"use client";

import { useMutation } from "@tanstack/react-query";
import { type FocusEvent, type FormEvent, useState } from "react";

import { primaryButton } from "@/components/styles";
import { api } from "@/lib/api";
import { focusInput, hasErrors } from "@/lib/fieldChecks";

import type { EmailLink } from "../session/emailLink";
import { type NewPasswordResult, setNewPassword } from "./newPasswordRequests";
import { PasswordField } from "../form/PasswordField";
import {
  checkNewPassword,
  checkNewPasswordField,
  NEW_PASSWORD_FIELDS,
  type NewPasswordDetails,
  type NewPasswordErrors,
  newPasswordErrorsAfterEdit,
  type NewPasswordField,
  newPasswordFieldOfInputName,
  toNewPasswordDetails,
} from "./resetPasswordChecks";

export type NewPasswordOutcomes = {
  onPasswordChanged: () => void;
  onLinkUnusable: () => void;
};

export function ResetPasswordForm({
  link,
  onPasswordChanged,
  onLinkUnusable,
}: { link: EmailLink } & NewPasswordOutcomes) {
  const newPasswordRequest = useMutation({
    mutationFn: (newPassword: string) => setNewPassword(api, link, newPassword),
  });
  const isAskingBackend = newPasswordRequest.isPending;
  const [errors, setErrors] = useState<NewPasswordErrors>({});
  const [formError, setFormError] = useState<string>();
  const shownErrors = errorsShownOnFields(errors, formError);

  function handleChange(event: FormEvent<HTMLFormElement>) {
    setFormError(undefined);
    const field = fieldOf(event.target);
    const details = readForm(event.currentTarget);
    setErrors((errors) => newPasswordErrorsAfterEdit(errors, field, details));
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    const field = fieldOf(event.target);
    if (!field) return;
    const error = checkNewPasswordField(field, readForm(event.currentTarget));
    if (error) setErrors((errors) => ({ ...errors, [field]: error }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isAskingBackend) return;
    const form = event.currentTarget;
    const details = readForm(form);
    const errorsBeforeReset = checkNewPassword(details);
    if (hasErrors(errorsBeforeReset)) showErrors(form, errorsBeforeReset);
    else sendNewPassword(form, details.newPassword);
  }

  function showErrors(form: HTMLFormElement, fieldErrors: NewPasswordErrors, message?: string) {
    setErrors(fieldErrors);
    setFormError(message);
    focusFirstFieldWithError(form, errorsShownOnFields(fieldErrors, message));
  }

  function sendNewPassword(form: HTMLFormElement, newPassword: string) {
    newPasswordRequest.mutate(newPassword, {
      onSuccess: (result) => showOutcome(form, result),
    });
  }

  function showOutcome(form: HTMLFormElement, result: NewPasswordResult) {
    switch (result.kind) {
      case "changed":
        return onPasswordChanged();
      case "linkUnusable":
        return onLinkUnusable();
      case "notChanged":
        return showErrors(form, result.fieldErrors, result.formError);
    }
  }

  return (
    <form
      noValidate
      onChange={handleChange}
      onBlur={handleBlur}
      onSubmit={handleSubmit}
      className="mt-10"
    >
      <PasswordField
        label="Neues Passwort"
        name="newPassword"
        autoComplete="new-password"
        placeholder="Neues Passwort"
        error={shownErrors.newPassword}
      />
      <div className="mt-[15px]">
        <PasswordField
          label="Neues Passwort bestätigen"
          name="repeatedPassword"
          autoComplete="new-password"
          placeholder="Neues Passwort bestätigen"
          error={shownErrors.repeatedPassword}
        />
      </div>
      <div className="mt-[15px] flex justify-end">
        <button type="submit" disabled={isAskingBackend} className={primaryButton}>
          Passwort ändern
        </button>
      </div>
    </form>
  );
}

function errorsShownOnFields(
  errors: NewPasswordErrors,
  formError: string | undefined,
): NewPasswordErrors {
  return { ...errors, repeatedPassword: errors.repeatedPassword ?? formError };
}

function readForm(form: HTMLFormElement): NewPasswordDetails {
  return toNewPasswordDetails(new FormData(form));
}

function fieldOf(target: EventTarget): NewPasswordField | undefined {
  return target instanceof HTMLInputElement ? newPasswordFieldOfInputName(target.name) : undefined;
}

function focusFirstFieldWithError(form: HTMLFormElement, errors: NewPasswordErrors) {
  const field = NEW_PASSWORD_FIELDS.find((field) => errors[field]);
  if (field) focusInput(form, field);
}
