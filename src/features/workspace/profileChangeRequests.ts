import { explainFieldMessages, fetchCsrfCookie } from "@/features/auth";
import { type Api, askBackend, type Schema } from "@/lib/api";

import { type LoggedInUser, loggedInUserOf } from "./loggedInUserRequests";
import type { EmailChange, ProfileChanges, ProfileErrors } from "./profileChecks";

export const PROFILE_NOT_SAVED =
  "Dein Profil konnte leider nicht gespeichert werden. Bitte versuche es in einem Moment noch einmal.";

export type ProfileSaving =
  | { kind: "saved"; user: LoggedInUser }
  | { kind: "notSaved"; user: LoggedInUser; fieldErrors: ProfileErrors; formError?: string };

type NameMessages = Schema<"ProfileChangeValidationError">;
type EmailMessages = Schema<"EmailChangeValidationError">;

export async function saveProfileChanges(
  api: Api,
  user: LoggedInUser,
  changes: ProfileChanges,
): Promise<ProfileSaving> {
  const hasNothingToSave = changes.name === undefined && changes.email === undefined;
  if (hasNothingToSave) return { kind: "saved", user };
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return notSaved(user, PROFILE_NOT_SAVED);
  const afterName = await saveName(api, user, changes.name);
  if (afterName.kind === "notSaved") return afterName;
  return askForEmailChange(api, afterName.user, changes.email);
}

async function saveName(
  api: Api,
  user: LoggedInUser,
  name: string | undefined,
): Promise<ProfileSaving> {
  if (name === undefined) return { kind: "saved", user };
  const answer = await askBackend(
    () => api.PATCH("/api/v1/me/", { body: { full_name: name } }),
    PROFILE_NOT_SAVED,
  );
  switch (answer.kind) {
    case "accepted":
      return answer.data ? { kind: "saved", user: loggedInUserOf(answer.data) } : notSaved(user);
    case "invalid":
      return { kind: "notSaved", user, ...explainNameMessages(answer.errors) };
    case "refused":
    case "failed":
      return notSaved(user, answer.message);
  }
}

async function askForEmailChange(
  api: Api,
  user: LoggedInUser,
  email: EmailChange | undefined,
): Promise<ProfileSaving> {
  if (email === undefined) return { kind: "saved", user };
  const answer = await askBackend(
    () =>
      api.POST("/api/v1/me/email/", {
        body: { email: email.address, password: email.password },
      }),
    PROFILE_NOT_SAVED,
  );
  switch (answer.kind) {
    case "accepted":
      return { kind: "saved", user: { ...user, pendingEmail: email.address } };
    case "invalid":
      return { kind: "notSaved", user, ...explainEmailMessages(answer.errors) };
    case "refused":
    case "failed":
      return notSaved(user, answer.message);
  }
}

function explainNameMessages(messages: NameMessages) {
  const messagesOfInputs = {
    name: messages.full_name,
    non_field_errors: messages.non_field_errors,
  };
  return explainFieldMessages(messagesOfInputs, ["name"], PROFILE_NOT_SAVED);
}

function explainEmailMessages(messages: EmailMessages) {
  return explainFieldMessages(messages, ["email", "password"], PROFILE_NOT_SAVED);
}

function notSaved(user: LoggedInUser, formError = PROFILE_NOT_SAVED): ProfileSaving {
  return { kind: "notSaved", user, fieldErrors: {}, formError };
}
