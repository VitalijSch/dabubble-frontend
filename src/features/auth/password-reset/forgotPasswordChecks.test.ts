import { describe, expect, it } from "vitest";

import { EMAIL_INVALID, EMAIL_MISSING } from "../form/fieldChecks";
import {
  checkResetEmail,
  checkTypedResetEmail,
  readResetEmail,
  resetEmailErrorAfterEdit,
} from "./forgotPasswordChecks";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const VALID_EMAIL = "frederik@beispiel.de";

describe("readResetEmail", () => {
  it("reads the email without surrounding spaces", () => {
    expect(readResetEmail(form({ email: " frederik@beispiel.de " }))).toBe(VALID_EMAIL);
  });

  it("reads a missing input as empty", () => {
    expect(readResetEmail(form({}))).toBe("");
  });
});

describe("checkTypedResetEmail", () => {
  it("accepts a valid email and rejects an invalid one, like the login", () => {
    expect(checkTypedResetEmail(VALID_EMAIL)).toBeUndefined();
    expect(checkTypedResetEmail("frederik@")).toBe(EMAIL_INVALID);
  });

  it("says nothing about an empty email yet, because only E-Mail senden asks for it", () => {
    expect(checkTypedResetEmail("")).toBeUndefined();
  });
});

describe("checkResetEmail", () => {
  it("finds nothing wrong with a valid email", () => {
    expect(checkResetEmail(VALID_EMAIL)).toBeUndefined();
  });

  it("asks for a missing email", () => {
    expect(checkResetEmail("")).toBe(EMAIL_MISSING);
  });

  it("returns the format message for an invalid email", () => {
    expect(checkResetEmail("frederik")).toBe(EMAIL_INVALID);
  });
});

describe("resetEmailErrorAfterEdit", () => {
  it("shows no message while there was none before", () => {
    expect(resetEmailErrorAfterEdit(undefined, "frederik")).toBeUndefined();
  });

  it("clears the message once the edit fixed the email", () => {
    expect(resetEmailErrorAfterEdit(EMAIL_INVALID, VALID_EMAIL)).toBeUndefined();
  });

  it("keeps the message while the edit has not fixed the email", () => {
    expect(resetEmailErrorAfterEdit(EMAIL_INVALID, "frederik@")).toBe(EMAIL_INVALID);
  });

  it("turns the missing-email message into the format message while the email is unfinished", () => {
    expect(resetEmailErrorAfterEdit(EMAIL_MISSING, "f")).toBe(EMAIL_INVALID);
  });
});
