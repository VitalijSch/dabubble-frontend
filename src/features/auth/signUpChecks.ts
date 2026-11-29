import { z } from "zod";

import type { Schema } from "@/lib/api";

export type SignUpDetails = Schema<"SignUpDetailsRequest">;

export type TextSignUpField = "full_name" | "email" | "password";
export type SignUpField = TextSignUpField | "accept_privacy_policy";
export type FieldErrors = Partial<Record<SignUpField, string>>;

export const TEXT_SIGN_UP_FIELDS: TextSignUpField[] = ["full_name", "email", "password"];
export const SIGN_UP_FIELDS: SignUpField[] = [...TEXT_SIGN_UP_FIELDS, "accept_privacy_policy"];

export const INPUT_NAME_OF_FIELD = {
  full_name: "name",
  email: "email",
  password: "password",
  accept_privacy_policy: "privacy",
} as const satisfies Record<SignUpField, string>;

const BACKEND_PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_TOO_SHORT = `Dieses Passwort ist zu kurz. Es muss mindestens ${BACKEND_PASSWORD_MIN_LENGTH} Zeichen enthalten.`;

export const EMAIL_INVALID = "Bitte gib eine gültige E-Mail-Adresse ein.";

export const REQUIRED_FIELD_MESSAGES: Record<SignUpField, string> = {
  full_name: "Bitte gib deinen Namen und Nachnamen ein.",
  email: "Bitte gib deine E-Mail-Adresse ein.",
  password: "Bitte gib ein Passwort ein.",
  accept_privacy_policy: "Bitte stimme der Datenschutzerklärung zu.",
};

const FORMAT_RULES: Partial<Record<TextSignUpField, z.ZodType<string>>> = {
  email: z.email({ pattern: z.regexes.html5Email, error: EMAIL_INVALID }),
  password: z.string().min(BACKEND_PASSWORD_MIN_LENGTH, { error: PASSWORD_TOO_SHORT }),
};

export function toSignUpDetails(form: FormData): SignUpDetails {
  return {
    full_name: readText(form, INPUT_NAME_OF_FIELD.full_name).trim(),
    email: readText(form, INPUT_NAME_OF_FIELD.email).trim(),
    password: readText(form, INPUT_NAME_OF_FIELD.password),
    accept_privacy_policy: form.has(INPUT_NAME_OF_FIELD.accept_privacy_policy),
  };
}

function readText(form: FormData, inputName: string): string {
  const typed = form.get(inputName);
  return typeof typed === "string" ? typed : "";
}

export function fieldOfInputName(inputName: string): SignUpField | undefined {
  return SIGN_UP_FIELDS.find((field) => INPUT_NAME_OF_FIELD[field] === inputName);
}

export function isTextSignUpField(field: SignUpField): field is TextSignUpField {
  return field !== "accept_privacy_policy";
}

export function checkSignUpField(field: TextSignUpField, typed: string): string | undefined {
  const rule = FORMAT_RULES[field];
  const isStillEmpty = typed === "";
  if (!rule || isStillEmpty) return undefined;
  return rule.safeParse(typed).error?.issues[0]?.message;
}

export function checkSignUpDetails(details: SignUpDetails): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of TEXT_SIGN_UP_FIELDS) {
    const error = checkRequiredField(field, details[field]);
    if (error) errors[field] = error;
  }
  if (!details.accept_privacy_policy) {
    errors.accept_privacy_policy = REQUIRED_FIELD_MESSAGES.accept_privacy_policy;
  }
  return errors;
}

function checkRequiredField(field: TextSignUpField, typed: string): string | undefined {
  return typed === "" ? REQUIRED_FIELD_MESSAGES[field] : checkSignUpField(field, typed);
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
