import { type AvatarChoice, chosenAvatarIdOf } from "@/features/avatars";
import { checkEmail } from "@/lib/fieldChecks";

import type { LoggedInUser } from "./loggedInUserRequests";

export const NAME_MISSING = "Bitte gib deinen Namen ein.";
export const CURRENT_PASSWORD_MISSING =
  "Bitte gib dein aktuelles Passwort ein, um deine E-Mail-Adresse zu ändern.";

export type ProfileInput = "name" | "email" | "password";
export type ProfileErrors = Partial<Record<ProfileInput | "picture", string>>;

export type TypedProfile = Record<ProfileInput, string>;

export type EmailChange = { address: string; password: string };
export type ProfileChanges = { name?: string; email?: EmailChange; picture?: AvatarChoice };

export function asksForPassword(user: LoggedInUser, typedEmail: string): boolean {
  return typedEmail.trim() !== user.email;
}

export function checkTypedProfile(user: LoggedInUser, typed: TypedProfile): ProfileErrors {
  const errors: ProfileErrors = {};
  const nameError = checkName(typed.name);
  const emailError = checkEmail(typed.email.trim());
  const passwordError = checkCurrentPassword(user, typed);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  return errors;
}

function checkName(name: string): string | undefined {
  return name.trim() === "" ? NAME_MISSING : undefined;
}

function checkCurrentPassword(user: LoggedInUser, typed: TypedProfile): string | undefined {
  const isPasswordMissing = asksForPassword(user, typed.email) && typed.password === "";
  return isPasswordMissing ? CURRENT_PASSWORD_MISSING : undefined;
}

export function changesOf(user: LoggedInUser, typed: TypedProfile): ProfileChanges {
  const changes: ProfileChanges = {};
  const name = typed.name.trim();
  if (name !== user.fullName) changes.name = name;
  if (asksForPassword(user, typed.email)) {
    changes.email = { address: typed.email.trim(), password: typed.password };
  }
  return changes;
}

export function pictureChangeOf(
  user: LoggedInUser,
  picked: AvatarChoice | undefined,
): ProfileChanges {
  if (picked === undefined || isAvatarTheUserHas(user, picked)) return {};
  return { picture: picked };
}

function isAvatarTheUserHas(user: LoggedInUser, picked: AvatarChoice): boolean {
  return picked.kind === "built-in" && picked.id === chosenAvatarIdOf(user.picture);
}
