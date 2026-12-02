import { checkFormat, EMAIL_MISSING, EMAIL_RULE, readText } from "../form/fieldChecks";

export const RESET_EMAIL_INPUT_NAME = "email";

export function readResetEmail(form: FormData): string {
  return readText(form, RESET_EMAIL_INPUT_NAME).trim();
}

export function checkTypedResetEmail(email: string): string | undefined {
  return checkFormat(EMAIL_RULE, email);
}

export function checkResetEmail(email: string): string | undefined {
  return email === "" ? EMAIL_MISSING : checkTypedResetEmail(email);
}

export function resetEmailErrorAfterEdit(
  error: string | undefined,
  email: string,
): string | undefined {
  return error ? checkTypedResetEmail(email) : undefined;
}
