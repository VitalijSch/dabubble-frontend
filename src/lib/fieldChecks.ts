import { z } from "zod";

export type FormatRule = z.ZodType<string>;
export type ErrorsOfFields<Field extends string> = Partial<Record<Field, string>>;

export const EMAIL_MISSING = "Bitte gib deine E-Mail-Adresse ein.";
export const PASSWORD_MISSING = "Bitte gib ein Passwort ein.";
export const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";

export const BACKEND_PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_TOO_SHORT = `Dieses Passwort ist zu kurz. Es muss mindestens ${BACKEND_PASSWORD_MIN_LENGTH} Zeichen enthalten.`;

export const EMAIL_RULE: FormatRule = z.email({
  pattern: z.regexes.html5Email,
  error: EMAIL_INVALID,
});

export function readText(form: FormData, inputName: string): string {
  const typed = form.get(inputName);
  return typeof typed === "string" ? typed : "";
}

export function checkFormat(rule: FormatRule | undefined, typed: string): string | undefined {
  const isStillEmpty = typed === "";
  if (!rule || isStillEmpty) return undefined;
  return rule.safeParse(typed).error?.issues[0]?.message;
}

export function checkEmail(email: string): string | undefined {
  return email === "" ? EMAIL_MISSING : checkFormat(EMAIL_RULE, email);
}

export function hasErrors(errors: ErrorsOfFields<string>): boolean {
  return Object.keys(errors).length > 0;
}

export function recheckAfterEdit<Field extends string>(
  errors: ErrorsOfFields<Field>,
  field: Field | undefined,
  recheck: (field: Field) => string | undefined,
): ErrorsOfFields<Field> {
  if (!field || !errors[field]) return errors;
  return { ...errors, [field]: recheck(field) };
}

export function focusInput(form: HTMLFormElement, inputName: string) {
  const input = form.elements.namedItem(inputName);
  if (input instanceof HTMLInputElement) input.focus();
}
