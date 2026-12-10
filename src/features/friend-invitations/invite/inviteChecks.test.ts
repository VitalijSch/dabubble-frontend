import { describe, expect, it } from "vitest";

import { EMAIL_INVALID } from "@/lib/fieldChecks";

import {
  checkFriendEmail,
  FRIEND_EMAIL_MISSING,
  friendEmailErrorAfterEdit,
  readFriendEmail,
} from "./inviteChecks";

const formWithEmail = (email: string) => {
  const form = new FormData();
  form.set("email", email);
  return form;
};

describe("checkFriendEmail", () => {
  it("asks for the friend's email when the field is empty", () => {
    expect(checkFriendEmail("")).toBe(FRIEND_EMAIL_MISSING);
  });

  it("explains the format when the email is badly formed", () => {
    expect(checkFriendEmail("sofia@")).toBe(EMAIL_INVALID);
  });

  it("accepts a well-formed email", () => {
    expect(checkFriendEmail("sofia@beispiel.de")).toBeUndefined();
  });
});

describe("friendEmailErrorAfterEdit", () => {
  const NO_ACCOUNT = "Wir haben kein Konto mit dieser E-Mail-Adresse gefunden.";

  it("shows nothing new while the field had no error", () => {
    expect(friendEmailErrorAfterEdit(undefined, "sofia@")).toBeUndefined();
  });

  it("removes the backend's message once the email is edited into a well-formed one", () => {
    expect(friendEmailErrorAfterEdit(NO_ACCOUNT, "lena@beispiel.de")).toBeUndefined();
  });

  it("keeps explaining the format while the edited email is still badly formed", () => {
    expect(friendEmailErrorAfterEdit(EMAIL_INVALID, "sofia@")).toBe(EMAIL_INVALID);
  });

  it("does not ask for the email again while the field is being emptied", () => {
    expect(friendEmailErrorAfterEdit(NO_ACCOUNT, "")).toBeUndefined();
  });
});

describe("readFriendEmail", () => {
  it("reads the typed email without the spaces around it", () => {
    expect(readFriendEmail(formWithEmail("  sofia@beispiel.de "))).toBe("sofia@beispiel.de");
  });

  it("reads an empty email when the field is missing", () => {
    expect(readFriendEmail(new FormData())).toBe("");
  });
});
