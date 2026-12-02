import {
  checkFormat,
  EMAIL_MISSING,
  EMAIL_RULE,
  type ErrorsOfFields,
  type FormatRule,
  PASSWORD_MISSING,
  readText,
  recheckAfterEdit,
} from "../form/fieldChecks";

export type LoginDetails = { email: string; password: string };
export type LoginField = keyof LoginDetails;
export type LoginErrors = ErrorsOfFields<LoginField>;

export const LOGIN_FIELDS: LoginField[] = ["email", "password"];

const REQUIRED_FIELD_MESSAGES: Record<LoginField, string> = {
  email: EMAIL_MISSING,
  password: PASSWORD_MISSING,
};

const FORMAT_RULES: Partial<Record<LoginField, FormatRule>> = { email: EMAIL_RULE };

export function toLoginDetails(form: FormData): LoginDetails {
  return {
    email: readText(form, "email").trim(),
    password: readText(form, "password"),
  };
}

export function loginFieldOfInputName(inputName: string): LoginField | undefined {
  return LOGIN_FIELDS.find((field) => field === inputName);
}

export function checkLoginField(field: LoginField, typed: string): string | undefined {
  return checkFormat(FORMAT_RULES[field], typed);
}

export function checkLoginDetails(details: LoginDetails): LoginErrors {
  const errors: LoginErrors = {};
  for (const field of LOGIN_FIELDS) {
    const error = checkRequiredField(field, details[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

function checkRequiredField(field: LoginField, typed: string): string | undefined {
  return typed === "" ? REQUIRED_FIELD_MESSAGES[field] : checkLoginField(field, typed);
}

export function loginErrorsAfterEdit(
  errors: LoginErrors,
  field: LoginField | undefined,
  details: LoginDetails,
): LoginErrors {
  return recheckAfterEdit(errors, field, (field) => checkLoginField(field, details[field]));
}
