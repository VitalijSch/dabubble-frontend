import { explainFieldMessages } from "@/features/auth";
import { type Api, askBackend, fetchCsrfCookie, type Schema, toMultipart } from "@/lib/api";

import { type LoggedInUser, loggedInUserOf } from "./loggedInUserRequests";
import type { EmailChange, ProfileChanges, ProfileErrors } from "./profileChecks";

export const PROFILE_NOT_SAVED =
  "Dein Profil konnte leider nicht gespeichert werden. Bitte versuche es in einem Moment noch einmal.";

export type ProfileSaving =
  | { kind: "saved"; user: LoggedInUser }
  | { kind: "notSaved"; user: LoggedInUser; fieldErrors: ProfileErrors; formError?: string };

type ProfileMessages = Schema<"ProfileChangeValidationError">;
type ProfileFields = Pick<ProfileChanges, "name" | "picture">;
type EmailMessages = Schema<"EmailChangeValidationError">;

export async function saveProfileChanges(
  api: Api,
  user: LoggedInUser,
  changes: ProfileChanges,
): Promise<ProfileSaving> {
  const hasNothingToSave = Object.values(changes).every((change) => change === undefined);
  if (hasNothingToSave) return { kind: "saved", user };
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return notSaved(user, PROFILE_NOT_SAVED);
  const afterFields = await saveProfileFields(api, user, changes);
  if (afterFields.kind === "notSaved") return afterFields;
  return askForEmailChange(api, afterFields.user, changes.email);
}

async function saveProfileFields(
  api: Api,
  user: LoggedInUser,
  { name, picture }: ProfileFields,
): Promise<ProfileSaving> {
  const hasNoFieldToSave = name === undefined && picture === undefined;
  if (hasNoFieldToSave) return { kind: "saved", user };
  const answer = await askBackend(() => patchProfile(api, { name, picture }), PROFILE_NOT_SAVED);
  switch (answer.kind) {
    case "accepted":
      return answer.data ? { kind: "saved", user: loggedInUserOf(answer.data) } : notSaved(user);
    case "invalid":
      return { kind: "notSaved", user, ...explainProfileMessages(answer.errors) };
    case "refused":
    case "failed":
      return notSaved(user, answer.message);
  }
}

function patchProfile(api: Api, { name, picture }: ProfileFields) {
  if (picture?.kind === "upload") {
    const body = { full_name: name, avatar: picture.file };
    return api.PATCH("/api/v1/me/", { body, bodySerializer: toMultipart });
  }
  return api.PATCH("/api/v1/me/", { body: { full_name: name, default_avatar: picture?.id } });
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

function explainProfileMessages(messages: ProfileMessages) {
  const messagesOfInputs = {
    name: messages.full_name,
    picture: messages.avatar ?? messages.default_avatar,
    non_field_errors: messages.non_field_errors,
  };
  return explainFieldMessages(messagesOfInputs, ["name", "picture"], PROFILE_NOT_SAVED);
}

function explainEmailMessages(messages: EmailMessages) {
  return explainFieldMessages(messages, ["email", "password"], PROFILE_NOT_SAVED);
}

function notSaved(user: LoggedInUser, formError = PROFILE_NOT_SAVED): ProfileSaving {
  return { kind: "notSaved", user, fieldErrors: {}, formError };
}
