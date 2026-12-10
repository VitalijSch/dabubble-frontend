import { describe, expect, it } from "vitest";

import { EMAIL_INVALID } from "@/lib/fieldChecks";

import { checkFriendEmail, FRIEND_EMAIL_MISSING, readFriendEmail } from "./inviteChecks";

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

describe("readFriendEmail", () => {
  it("reads the typed email without the spaces around it", () => {
    expect(readFriendEmail(formWithEmail("  sofia@beispiel.de "))).toBe("sofia@beispiel.de");
  });

  it("reads an empty email when the field is missing", () => {
    expect(readFriendEmail(new FormData())).toBe("");
  });
});
