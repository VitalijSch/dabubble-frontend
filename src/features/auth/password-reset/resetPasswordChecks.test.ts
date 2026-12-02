import { describe, expect, it } from "vitest";

import { PASSWORD_MISSING, PASSWORD_TOO_SHORT } from "../form/fieldChecks";
import {
  checkNewPassword,
  checkNewPasswordField,
  type NewPasswordDetails,
  newPasswordErrorsAfterEdit,
  PASSWORDS_DIFFERENT,
  REPEATED_PASSWORD_MISSING,
  toNewPasswordDetails,
} from "./resetPasswordChecks";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const NEW_PASSWORD = "Geheim123!";
const matching: NewPasswordDetails = { newPassword: NEW_PASSWORD, repeatedPassword: NEW_PASSWORD };
const different: NewPasswordDetails = { newPassword: NEW_PASSWORD, repeatedPassword: "Geheim" };
const SEVEN_CHARACTERS = "Geheim1";
const EIGHT_CHARACTERS = "Geheim12";

describe("toNewPasswordDetails", () => {
  it("reads both passwords without trimming them", () => {
    expect(toNewPasswordDetails(form({ newPassword: " neu ", repeatedPassword: " neu " }))).toEqual(
      { newPassword: " neu ", repeatedPassword: " neu " },
    );
  });

  it("reads missing inputs as empty", () => {
    expect(toNewPasswordDetails(form({}))).toEqual({ newPassword: "", repeatedPassword: "" });
  });
});

describe("checkNewPasswordField", () => {
  it("accepts a repeated password that matches the new one", () => {
    expect(checkNewPasswordField("repeatedPassword", matching)).toBeUndefined();
  });

  it("says the passwords differ when the repeated one does not match", () => {
    expect(checkNewPasswordField("repeatedPassword", different)).toBe(PASSWORDS_DIFFERENT);
  });

  it("says a new password of 7 characters is too short, like the sign-up", () => {
    expect(
      checkNewPasswordField("newPassword", { ...matching, newPassword: SEVEN_CHARACTERS }),
    ).toBe(PASSWORD_TOO_SHORT);
  });

  it("accepts a new password of exactly 8 characters", () => {
    expect(
      checkNewPasswordField("newPassword", { ...matching, newPassword: EIGHT_CHARACTERS }),
    ).toBe(undefined);
  });

  it("checks the length of the new password even when the repeated one is still empty", () => {
    expect(
      checkNewPasswordField("newPassword", { newPassword: "kurz", repeatedPassword: "" }),
    ).toBe(PASSWORD_TOO_SHORT);
  });

  it.each(["newPassword", "repeatedPassword"] as const)(
    "says nothing about an empty %s yet, because only Passwort ändern asks for what is missing",
    (field) => {
      expect(checkNewPasswordField(field, { ...matching, [field]: "" })).toBeUndefined();
    },
  );

  it("does not call a repeated password different while the new one is still empty", () => {
    expect(
      checkNewPasswordField("repeatedPassword", { newPassword: "", repeatedPassword: "Geheim" }),
    ).toBeUndefined();
  });
});

describe("checkNewPassword", () => {
  it("finds nothing wrong with two matching passwords", () => {
    expect(checkNewPassword(matching)).toEqual({});
  });

  it("asks for both passwords when the form is empty", () => {
    expect(checkNewPassword({ newPassword: "", repeatedPassword: "" })).toEqual({
      newPassword: PASSWORD_MISSING,
      repeatedPassword: REPEATED_PASSWORD_MISSING,
    });
    expect(REPEATED_PASSWORD_MISSING).toBe("Bitte gib dein neues Passwort noch einmal ein.");
  });

  it("asks for the repeated password when only the new one is typed", () => {
    expect(checkNewPassword({ ...matching, repeatedPassword: "" })).toEqual({
      repeatedPassword: REPEATED_PASSWORD_MISSING,
    });
  });

  it("asks only for the new password when only the repeated one is typed", () => {
    expect(checkNewPassword({ ...matching, newPassword: "" })).toEqual({
      newPassword: PASSWORD_MISSING,
    });
  });

  it("puts the mismatch on the repeated password", () => {
    expect(checkNewPassword(different)).toEqual({ repeatedPassword: PASSWORDS_DIFFERENT });
    expect(PASSWORDS_DIFFERENT).toBe("Deine Passwörter stimmen nicht überein.");
  });

  it("says the new password is too short even when both are the same", () => {
    expect(
      checkNewPassword({ newPassword: SEVEN_CHARACTERS, repeatedPassword: SEVEN_CHARACTERS }),
    ).toEqual({ newPassword: PASSWORD_TOO_SHORT });
  });

  it("names both problems when the new password is too short and the repeated one differs", () => {
    expect(checkNewPassword({ newPassword: "kurz", repeatedPassword: "kurz2" })).toEqual({
      newPassword: PASSWORD_TOO_SHORT,
      repeatedPassword: PASSWORDS_DIFFERENT,
    });
  });

  it("treats passwords that differ only in case or spaces as different", () => {
    expect(checkNewPassword({ ...matching, repeatedPassword: "geheim123!" })).toEqual({
      repeatedPassword: PASSWORDS_DIFFERENT,
    });
    expect(checkNewPassword({ ...matching, repeatedPassword: `${NEW_PASSWORD} ` })).toEqual({
      repeatedPassword: PASSWORDS_DIFFERENT,
    });
  });
});

describe("newPasswordErrorsAfterEdit", () => {
  it("shows no message while there was none before", () => {
    expect(newPasswordErrorsAfterEdit({}, "repeatedPassword", different)).toEqual({});
  });

  it("clears the missing-password message as soon as something is typed", () => {
    expect(
      newPasswordErrorsAfterEdit({ newPassword: PASSWORD_MISSING }, "newPassword", matching),
    ).toEqual({ newPassword: undefined });
  });

  it("turns the missing message into the too-short message while the new password is short", () => {
    expect(
      newPasswordErrorsAfterEdit({ newPassword: PASSWORD_MISSING }, "newPassword", {
        ...matching,
        newPassword: "G",
      }),
    ).toEqual({ newPassword: PASSWORD_TOO_SHORT });
  });

  it("clears the too-short message once the new password has 8 characters", () => {
    expect(
      newPasswordErrorsAfterEdit({ newPassword: PASSWORD_TOO_SHORT }, "newPassword", {
        ...matching,
        newPassword: EIGHT_CHARACTERS,
      }),
    ).toEqual({ newPassword: undefined });
  });

  it("turns the missing message into the mismatch while the repeated password is unfinished", () => {
    expect(
      newPasswordErrorsAfterEdit(
        { repeatedPassword: REPEATED_PASSWORD_MISSING },
        "repeatedPassword",
        { ...matching, repeatedPassword: "G" },
      ),
    ).toEqual({ repeatedPassword: PASSWORDS_DIFFERENT });
  });

  it("clears the mismatch once the repeated password matches", () => {
    expect(
      newPasswordErrorsAfterEdit(
        { repeatedPassword: PASSWORDS_DIFFERENT },
        "repeatedPassword",
        matching,
      ),
    ).toEqual({ repeatedPassword: undefined });
  });

  it("clears the mismatch once an edit of the new password makes them match", () => {
    expect(
      newPasswordErrorsAfterEdit(
        { repeatedPassword: PASSWORDS_DIFFERENT },
        "newPassword",
        matching,
      ),
    ).toEqual({ repeatedPassword: undefined });
  });

  it("keeps the mismatch while an edit of the new password does not fix it", () => {
    const errors = { repeatedPassword: PASSWORDS_DIFFERENT };

    expect(newPasswordErrorsAfterEdit(errors, "newPassword", different)).toEqual(errors);
  });

  it("keeps asking for the repeated password while only the new one is edited", () => {
    const errors = { repeatedPassword: REPEATED_PASSWORD_MISSING };

    expect(
      newPasswordErrorsAfterEdit(errors, "newPassword", { ...matching, repeatedPassword: "" }),
    ).toEqual(errors);
  });

  it("ignores edits outside the password fields", () => {
    const errors = { newPassword: PASSWORD_MISSING };

    expect(newPasswordErrorsAfterEdit(errors, undefined, matching)).toEqual(errors);
  });
});
