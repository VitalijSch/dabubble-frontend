import { type Api, askBackend, type Schema } from "@/lib/api";

import { explainFieldMessages } from "../form/backendMessages";
import { fetchCsrfCookie } from "../session/csrfCookie";
import type { EmailLink } from "../session/emailLink";
import type { NewPasswordErrors } from "./resetPasswordChecks";

export const NEW_PASSWORD_NOT_SET =
  "Dein Passwort konnte leider nicht geändert werden. Bitte versuche es in einem Moment noch einmal.";

export type NewPasswordResult =
  | { kind: "changed" }
  | { kind: "linkUnusable" }
  | { kind: "notChanged"; fieldErrors: NewPasswordErrors; formError?: string };

type NewPasswordMessages = Schema<"PasswordResetValidationError">;

const LINK_UNUSABLE: NewPasswordResult = { kind: "linkUnusable" };
const NOT_SET: NewPasswordResult = {
  kind: "notChanged",
  fieldErrors: {},
  formError: NEW_PASSWORD_NOT_SET,
};

export async function setNewPassword(
  api: Api,
  link: EmailLink,
  newPassword: string,
): Promise<NewPasswordResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return NOT_SET;
  return sendNewPassword(api, link, newPassword);
}

async function sendNewPassword(
  api: Api,
  link: EmailLink,
  newPassword: string,
): Promise<NewPasswordResult> {
  const answer = await askBackend(
    () =>
      api.POST("/api/v1/auth/password-reset/confirm/", {
        body: { ...link, new_password: newPassword },
      }),
    NEW_PASSWORD_NOT_SET,
  );
  switch (answer.kind) {
    case "accepted":
      return { kind: "changed" };
    case "invalid":
      return explainInvalidNewPassword(answer.errors);
    case "refused":
      return LINK_UNUSABLE;
    case "failed":
      return { kind: "notChanged", fieldErrors: {}, formError: answer.message };
  }
}

function explainInvalidNewPassword(messages: NewPasswordMessages): NewPasswordResult {
  if (isAboutTheLink(messages)) return LINK_UNUSABLE;
  const messagesOfFields = {
    newPassword: messages.new_password,
    non_field_errors: messages.non_field_errors,
  };
  const explained = explainFieldMessages(messagesOfFields, ["newPassword"], NEW_PASSWORD_NOT_SET);
  return { kind: "notChanged", ...explained };
}

function isAboutTheLink({ uid, token }: NewPasswordMessages): boolean {
  return uid !== undefined || token !== undefined;
}
