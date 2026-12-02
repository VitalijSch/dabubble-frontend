import { describe, expect, it } from "vitest";

import { EMAIL_INVALID } from "../form/fieldChecks";
import type { SignUpDetails } from "./signUpChecks";
import { errorsAfterEdit, NO_ERRORS, withFieldError } from "./signUpFormErrors";

const details: SignUpDetails = {
  full_name: "Frederik Beck",
  email: "frederik@beispiel.de",
  password: "geheim123",
  accept_privacy_policy: true,
};

describe("errorsAfterEdit", () => {
  it("clears the form message on any edit", () => {
    const errors = { fieldErrors: {}, formError: "Zu viele Anfragen." };

    expect(errorsAfterEdit(errors, "full_name", details)).toEqual(NO_ERRORS);
  });

  it("leaves a field without a message alone", () => {
    const errors = { fieldErrors: { email: EMAIL_INVALID } };

    expect(errorsAfterEdit(errors, "full_name", details)).toEqual(errors);
  });

  it("clears a field's message once the edit fixed it", () => {
    const errors = { fieldErrors: { email: EMAIL_INVALID } };

    expect(errorsAfterEdit(errors, "email", details)).toEqual({
      fieldErrors: { email: undefined },
    });
  });

  it("keeps a field's message while the edit has not fixed it", () => {
    const errors = { fieldErrors: { email: EMAIL_INVALID } };

    expect(errorsAfterEdit(errors, "email", { ...details, email: "frederik@" })).toEqual(errors);
  });

  it("clears the privacy message as soon as the box is touched", () => {
    const errors = { fieldErrors: { accept_privacy_policy: "Bitte stimme zu." } };

    expect(errorsAfterEdit(errors, "accept_privacy_policy", details)).toEqual({
      fieldErrors: { accept_privacy_policy: undefined },
    });
  });

  it("ignores edits outside the sign-up fields", () => {
    const errors = { fieldErrors: { email: EMAIL_INVALID }, formError: "Fehler." };

    expect(errorsAfterEdit(errors, undefined, details)).toEqual({
      fieldErrors: { email: EMAIL_INVALID },
    });
  });
});

describe("withFieldError", () => {
  it("adds the message to the field and keeps the others", () => {
    const errors = {
      fieldErrors: { full_name: "Bitte gib deinen Namen ein." },
      formError: "Fehler.",
    };

    expect(withFieldError(errors, "email", EMAIL_INVALID)).toEqual({
      fieldErrors: { full_name: "Bitte gib deinen Namen ein.", email: EMAIL_INVALID },
      formError: "Fehler.",
    });
  });
});
