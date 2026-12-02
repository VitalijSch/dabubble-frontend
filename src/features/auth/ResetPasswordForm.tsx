"use client";

import { type FocusEvent, type FormEvent, useState } from "react";

import { focusInput, hasErrors } from "./fieldChecks";
import { PasswordField } from "./PasswordField";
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
import { primaryButton } from "./styles";

export function ResetPasswordForm() {
  const [errors, setErrors] = useState<NewPasswordErrors>({});

  function handleChange(event: FormEvent<HTMLFormElement>) {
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
    const form = event.currentTarget;
    const errorsBeforeReset = checkNewPassword(readForm(form));
    if (hasErrors(errorsBeforeReset)) showErrors(form, errorsBeforeReset);
  }

  function showErrors(form: HTMLFormElement, fieldErrors: NewPasswordErrors) {
    setErrors(fieldErrors);
    focusFirstFieldWithError(form, fieldErrors);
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
        error={errors.newPassword}
      />
      <div className="mt-[15px]">
        <PasswordField
          label="Neues Passwort bestätigen"
          name="repeatedPassword"
          autoComplete="new-password"
          placeholder="Neues Passwort bestätigen"
          error={errors.repeatedPassword}
        />
      </div>
      <div className="mt-[15px] flex justify-end">
        <button type="submit" className={primaryButton}>
          Passwort ändern
        </button>
      </div>
    </form>
  );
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
