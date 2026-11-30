import { type Api, askBackend, type Schema } from "@/lib/api";

import { hasErrors } from "./fieldChecks";
import { type FieldErrors, type SignUpDetails, SIGN_UP_FIELDS } from "./signUpChecks";

export const SIGN_UP_FAILED =
  "Das hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

export type DetailsCheckResult =
  { ok: true } | { ok: false; fieldErrors: FieldErrors; formError?: string };

export type AvatarFields = { default_avatar: Schema<"DefaultAvatarEnum"> } | { avatar: File };

export type CreateAccountResult =
  | { ok: true; verificationEmailSentTo: string }
  | { ok: false; avatarError?: string; formError?: string };

export async function checkDetailsWithBackend(
  api: Api,
  details: SignUpDetails,
): Promise<DetailsCheckResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/auth/sign-up/check/", { body: details }),
    SIGN_UP_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "invalid":
      return explainInvalidDetails(answer.errors);
    case "refused":
      return { ok: false, fieldErrors: {}, formError: SIGN_UP_FAILED };
    case "failed":
      return { ok: false, fieldErrors: {}, formError: answer.message };
  }
}

function explainInvalidDetails(errors: Schema<"SignUpDetailsValidationError">): DetailsCheckResult {
  const fieldErrors = firstMessageOfEachField(errors);
  const formError = firstMessage(errors.non_field_errors);
  if (formError) return { ok: false, fieldErrors, formError };
  const isRejectedWithoutReason = !hasErrors(fieldErrors);
  if (isRejectedWithoutReason) return { ok: false, fieldErrors, formError: SIGN_UP_FAILED };
  return { ok: false, fieldErrors };
}

export async function createAccount(
  api: Api,
  details: SignUpDetails,
  avatar: AvatarFields,
): Promise<CreateAccountResult> {
  const answer = await askBackend(
    () =>
      api.POST("/api/v1/auth/sign-up/", {
        body: { ...details, ...avatar },
        bodySerializer: toMultipart,
      }),
    SIGN_UP_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return resultForCreatedUser(answer.data);
    case "invalid":
      return explainRefusedAccount(answer.errors);
    case "refused":
      return { ok: false, formError: SIGN_UP_FAILED };
    case "failed":
      return { ok: false, formError: answer.message };
  }
}

function resultForCreatedUser(user: Schema<"User"> | undefined): CreateAccountResult {
  if (user === undefined) return { ok: false, formError: SIGN_UP_FAILED };
  return { ok: true, verificationEmailSentTo: user.email };
}

function toMultipart(body: Schema<"SignUpRequest">): FormData {
  const form = new FormData();
  for (const [name, sent] of Object.entries(body)) {
    if (sent !== undefined) form.append(name, sent instanceof Blob ? sent : String(sent));
  }
  return form;
}

function explainRefusedAccount(errors: Schema<"SignUpValidationError">): CreateAccountResult {
  const avatarError = firstMessage(errors.avatar) ?? firstMessage(errors.default_avatar);
  if (avatarError) return { ok: false, avatarError };
  const detailsError = Object.values(firstMessageOfEachField(errors))[0];
  return {
    ok: false,
    formError: detailsError ?? firstMessage(errors.non_field_errors) ?? SIGN_UP_FAILED,
  };
}

function firstMessage(messages: string[] | undefined): string | undefined {
  return messages?.[0];
}

function firstMessageOfEachField(errors: Partial<Record<string, string[]>>): FieldErrors {
  const firstMessages: FieldErrors = {};
  for (const field of SIGN_UP_FIELDS) {
    const message = firstMessage(errors[field]);
    if (message) firstMessages[field] = message;
  }
  return firstMessages;
}
