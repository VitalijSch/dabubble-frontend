"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type FocusEvent, type FormEvent, useCallback, useId, useState } from "react";

import { MailIcon, PersonIcon } from "@/components/icons";
import { TextField } from "@/components/TextField";
import { api } from "@/lib/api";
import { focusInput, hasErrors } from "@/lib/fieldChecks";
import { useWhenPageHidden } from "@/lib/pageHidden";

import { FormMessage } from "../form/FormMessage";
import { NextStepButton } from "../form/NextStepButton";
import { PasswordField } from "../form/PasswordField";
import { PrivacyCheckbox } from "./PrivacyCheckbox";
import { AVATAR_PATH } from "../session/routing";
import { useSignUp } from "./SignUpContext";
import {
  checkSignUpDetails,
  checkSignUpField,
  type FieldErrors,
  fieldOfInputName,
  INPUT_NAME_OF_FIELD,
  isTextSignUpField,
  type SignUpDetails,
  SIGN_UP_FIELDS,
  type SignUpField,
  toSignUpDetails,
} from "./signUpChecks";
import {
  errorsAfterEdit,
  NO_ERRORS,
  type SignUpFormErrors,
  withFieldError,
} from "./signUpFormErrors";
import { checkDetailsWithBackend } from "./signUpRequests";

export function SignUpForm() {
  const { signUpRun } = useSignUp();
  return <SignUpFormFields key={signUpRun} />;
}

function SignUpFormFields() {
  const router = useRouter();
  const { rememberCheckedDetails, forgetCheckedDetails } = useSignUp();
  const messageId = useId();
  const detailsCheck = useMutation({
    mutationFn: (details: SignUpDetails) => checkDetailsWithBackend(api, details),
  });
  const isAskingBackend = detailsCheck.isPending || detailsCheck.data?.ok === true;
  const [errors, setErrors] = useState<SignUpFormErrors>(NO_ERRORS);
  const privacyError = errors.fieldErrors.accept_privacy_policy;
  const forgetErrors = useCallback(() => setErrors(NO_ERRORS), []);
  useWhenPageHidden(forgetErrors);
  useWhenPageHidden(detailsCheck.reset);

  function handleChange(event: FormEvent<HTMLFormElement>) {
    forgetCheckedDetails();
    const field = fieldOf(event.target);
    const details = readForm(event.currentTarget);
    setErrors((errors) => errorsAfterEdit(errors, field, details));
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    const field = fieldOf(event.target);
    if (!field || !isTextSignUpField(field)) return;
    const error = checkSignUpField(field, readForm(event.currentTarget)[field]);
    if (error) setErrors((errors) => withFieldError(errors, field, error));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isAskingBackend) return;
    const form = event.currentTarget;
    const details = readForm(form);
    const errorsBeforeAsking = checkSignUpDetails(details);
    if (hasErrors(errorsBeforeAsking)) {
      showErrors(form, { fieldErrors: { ...errors.fieldErrors, ...errorsBeforeAsking } });
    } else {
      askBackendThenContinue(form, details);
    }
  }

  function showErrors(form: HTMLFormElement, errors: SignUpFormErrors) {
    setErrors(errors);
    focusFirstFieldWithError(form, errors.fieldErrors);
  }

  function askBackendThenContinue(form: HTMLFormElement, details: SignUpDetails) {
    detailsCheck.mutate(details, {
      onSuccess: (result) => {
        if (result.ok) goToAvatarStep(details);
        else showErrors(form, { fieldErrors: result.fieldErrors, formError: result.formError });
      },
    });
  }

  function goToAvatarStep(details: SignUpDetails) {
    rememberCheckedDetails(details);
    router.push(AVATAR_PATH);
  }

  return (
    <form noValidate onChange={handleChange} onBlur={handleBlur} onSubmit={handleSubmit}>
      <div className="flex flex-col gap-[15px]">
        <TextField
          label="Name und Nachname"
          icon={PersonIcon}
          name={INPUT_NAME_OF_FIELD.full_name}
          autoComplete="name"
          placeholder="Name und Nachname"
          error={errors.fieldErrors.full_name}
        />
        <TextField
          label="E-Mail-Adresse"
          icon={MailIcon}
          type="email"
          name={INPUT_NAME_OF_FIELD.email}
          autoComplete="email"
          placeholder="beispielname@email.com"
          error={errors.fieldErrors.email}
        />
        <PasswordField
          label="Passwort"
          name={INPUT_NAME_OF_FIELD.password}
          autoComplete="new-password"
          placeholder="Passwort"
          error={errors.fieldErrors.password}
        />
      </div>

      <div className="mt-[7px] flex min-h-8 items-center">
        <PrivacyCheckbox hasError={privacyError !== undefined} messageId={messageId} />
      </div>

      <FormMessage id={messageId}>{privacyError ?? errors.formError}</FormMessage>

      <NextStepButton isDisabled={isAskingBackend} />
    </form>
  );
}

function readForm(form: HTMLFormElement): SignUpDetails {
  return toSignUpDetails(new FormData(form));
}

function fieldOf(target: EventTarget): SignUpField | undefined {
  return target instanceof HTMLInputElement ? fieldOfInputName(target.name) : undefined;
}

function focusFirstFieldWithError(form: HTMLFormElement, fieldErrors: FieldErrors) {
  const field = SIGN_UP_FIELDS.find((field) => fieldErrors[field]);
  if (field) focusInput(form, INPUT_NAME_OF_FIELD[field]);
}
