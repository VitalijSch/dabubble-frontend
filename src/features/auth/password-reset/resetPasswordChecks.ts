import { z } from "zod";

import {
  BACKEND_PASSWORD_MIN_LENGTH,
  type ErrorsOfFields,
  PASSWORD_MISSING,
  PASSWORD_TOO_SHORT,
  readText,
  recheckAfterEdit,
} from "../form/fieldChecks";

export type NewPasswordDetails = { newPassword: string; repeatedPassword: string };
export type NewPasswordField = keyof NewPasswordDetails;
export type NewPasswordErrors = ErrorsOfFields<NewPasswordField>;

export const NEW_PASSWORD_FIELDS: NewPasswordField[] = ["newPassword", "repeatedPassword"];

export const REPEATED_PASSWORD_MISSING = "Bitte gib dein neues Passwort noch einmal ein.";
export const PASSWORDS_DIFFERENT = "Deine Passwörter stimmen nicht überein.";

const newPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, { error: PASSWORD_MISSING })
      .min(BACKEND_PASSWORD_MIN_LENGTH, { error: PASSWORD_TOO_SHORT }),
    repeatedPassword: z.string().min(1, { error: REPEATED_PASSWORD_MISSING }),
  })
  .refine(isMatchingOrUnfinished, {
    path: ["repeatedPassword"],
    error: PASSWORDS_DIFFERENT,
  }) satisfies z.ZodType<NewPasswordDetails>;

function isMatchingOrUnfinished({ newPassword, repeatedPassword }: NewPasswordDetails): boolean {
  const isUnfinished = newPassword === "" || repeatedPassword === "";
  return isUnfinished || newPassword === repeatedPassword;
}

export function toNewPasswordDetails(form: FormData): NewPasswordDetails {
  return {
    newPassword: readText(form, "newPassword"),
    repeatedPassword: readText(form, "repeatedPassword"),
  };
}

export function newPasswordFieldOfInputName(inputName: string): NewPasswordField | undefined {
  return NEW_PASSWORD_FIELDS.find((field) => field === inputName);
}

export function checkNewPasswordField(
  field: NewPasswordField,
  details: NewPasswordDetails,
): string | undefined {
  const isStillEmpty = details[field] === "";
  if (isStillEmpty) return undefined;
  return checkNewPassword(details)[field];
}

export function checkNewPassword(details: NewPasswordDetails): NewPasswordErrors {
  const issues = newPasswordSchema.safeParse(details).error?.issues ?? [];
  const errors: NewPasswordErrors = {};
  for (const { path, message } of issues) {
    const field = NEW_PASSWORD_FIELDS.find((field) => field === path[0]);
    if (field && !errors[field]) errors[field] = message;
  }
  return errors;
}

export function newPasswordErrorsAfterEdit(
  errors: NewPasswordErrors,
  field: NewPasswordField | undefined,
  details: NewPasswordDetails,
): NewPasswordErrors {
  const recheck = (field: NewPasswordField) => checkNewPasswordField(field, details);
  const afterEdit = recheckAfterEdit(errors, field, recheck);
  const showsMismatch = afterEdit.repeatedPassword === PASSWORDS_DIFFERENT;
  if (!showsMismatch) return afterEdit;
  return { ...afterEdit, repeatedPassword: recheck("repeatedPassword") };
}
