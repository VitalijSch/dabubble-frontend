import { describe, expect, it } from "vitest";

import { EMAIL_INVALID, EMAIL_MISSING, PASSWORD_MISSING } from "../form/fieldChecks";
import {
  checkLoginDetails,
  checkLoginField,
  type LoginDetails,
  loginErrorsAfterEdit,
  toLoginDetails,
} from "./loginChecks";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const details: LoginDetails = { email: "frederik@beispiel.de", password: "geheim123" };

describe("toLoginDetails", () => {
  it("reads email and password, trimming the email but not the password", () => {
    expect(toLoginDetails(form({ email: " frederik@beispiel.de ", password: " geheim " }))).toEqual(
      { email: "frederik@beispiel.de", password: " geheim " },
    );
  });

  it("reads missing inputs as empty", () => {
    expect(toLoginDetails(form({}))).toEqual({ email: "", password: "" });
  });
});

describe("checkLoginField", () => {
  it("accepts a valid email and rejects an invalid one, like the sign-up", () => {
    expect(checkLoginField("email", "frederik@beispiel.de")).toBeUndefined();
    expect(checkLoginField("email", "frederik@")).toBe(EMAIL_INVALID);
  });

  it("does not judge the password length, because only the backend knows the password", () => {
    expect(checkLoginField("password", "kurz")).toBeUndefined();
  });

  it.each(["email", "password"] as const)(
    "says nothing about an empty %s yet, because only Anmelden asks for what is missing",
    (field) => {
      expect(checkLoginField(field, "")).toBeUndefined();
    },
  );
});

describe("checkLoginDetails", () => {
  it("finds nothing in valid details", () => {
    expect(checkLoginDetails(details)).toEqual({});
  });

  it("asks for every missing field", () => {
    expect(checkLoginDetails({ email: "", password: "" })).toEqual({
      email: "Bitte gib deine E-Mail-Adresse ein.",
      password: "Bitte gib ein Passwort ein.",
    });
    expect(EMAIL_MISSING).toBe("Bitte gib deine E-Mail-Adresse ein.");
    expect(PASSWORD_MISSING).toBe("Bitte gib ein Passwort ein.");
  });

  it("returns the format message for an invalid email", () => {
    expect(checkLoginDetails({ ...details, email: "frederik" })).toEqual({ email: EMAIL_INVALID });
  });
});

describe("loginErrorsAfterEdit", () => {
  it("leaves a field without a message alone", () => {
    const errors = { email: EMAIL_INVALID };

    expect(loginErrorsAfterEdit(errors, "password", details)).toEqual(errors);
  });

  it("clears a field's message once the edit fixed it", () => {
    expect(loginErrorsAfterEdit({ email: EMAIL_INVALID }, "email", details)).toEqual({
      email: undefined,
    });
  });

  it("keeps a field's message while the edit has not fixed it", () => {
    const errors = { email: EMAIL_INVALID };

    expect(loginErrorsAfterEdit(errors, "email", { ...details, email: "frederik@" })).toEqual(
      errors,
    );
  });

  it("clears the missing-password message as soon as something is typed", () => {
    expect(loginErrorsAfterEdit({ password: PASSWORD_MISSING }, "password", details)).toEqual({
      password: undefined,
    });
  });

  it("ignores edits outside the login fields", () => {
    const errors = { email: EMAIL_INVALID };

    expect(loginErrorsAfterEdit(errors, undefined, details)).toEqual(errors);
  });
});
