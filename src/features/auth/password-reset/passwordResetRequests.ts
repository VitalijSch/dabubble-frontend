import { type Api, askBackend, type Schema } from "@/lib/api";

import { firstMessage } from "../form/backendMessages";
import { fetchCsrfCookie } from "../session/csrfCookie";
import type { EmailLink } from "../session/emailLink";

export const PASSWORD_RESET_FAILED =
  "Die E-Mail konnte leider nicht gesendet werden. Bitte versuche es in einem Moment noch einmal.";

export const RESET_LINK_CHECK_FAILED =
  "Dein Link konnte gerade nicht geprüft werden. Bitte versuche es in einem Moment noch einmal.";

export type PasswordResetEmailResult = { ok: true } | { ok: false; message: string };

export type ResetLinkCheck =
  { kind: "usable" } | { kind: "unusable" } | { kind: "failed"; message: string };

export async function askForPasswordResetEmail(
  api: Api,
  email: string,
): Promise<PasswordResetEmailResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return { ok: false, message: PASSWORD_RESET_FAILED };
  return sendPasswordResetRequest(api, email);
}

async function sendPasswordResetRequest(
  api: Api,
  email: string,
): Promise<PasswordResetEmailResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/auth/password-reset/", { body: { email } }),
    PASSWORD_RESET_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "invalid":
      return { ok: false, message: explainInvalidEmail(answer.errors) };
    case "refused":
      return { ok: false, message: PASSWORD_RESET_FAILED };
    case "failed":
      return { ok: false, message: answer.message };
  }
}

function explainInvalidEmail(errors: Schema<"PasswordResetRequestValidationError">): string {
  return (
    firstMessage(errors.email) ?? firstMessage(errors.non_field_errors) ?? PASSWORD_RESET_FAILED
  );
}

export async function checkResetLink(api: Api, link: EmailLink): Promise<ResetLinkCheck> {
  const answer = await askBackend(
    () => api.POST("/api/v1/auth/password-reset/check/", { body: link }),
    RESET_LINK_CHECK_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { kind: "usable" };
    case "invalid":
    case "refused":
      return { kind: "unusable" };
    case "failed":
      return { kind: "failed", message: answer.message };
  }
}
