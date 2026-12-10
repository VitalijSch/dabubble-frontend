import { checkFormat, EMAIL_RULE, readText } from "@/lib/fieldChecks";

export const FRIEND_EMAIL_INPUT_NAME = "email";
export const FRIEND_EMAIL_MISSING = "Bitte gib die E-Mail-Adresse deines Freundes ein.";

export function readFriendEmail(form: FormData): string {
  return readText(form, FRIEND_EMAIL_INPUT_NAME).trim();
}

export function checkFriendEmail(email: string): string | undefined {
  return email === "" ? FRIEND_EMAIL_MISSING : checkFormat(EMAIL_RULE, email);
}

export function friendEmailErrorAfterEdit(
  error: string | undefined,
  email: string,
): string | undefined {
  return error ? checkFormat(EMAIL_RULE, email) : undefined;
}
