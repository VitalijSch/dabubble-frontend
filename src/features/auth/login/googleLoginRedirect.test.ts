import { describe, expect, it } from "vitest";

import { GOOGLE_LOGIN_FAILED, readGoogleLoginRedirect } from "./googleLoginRedirect";

describe("readGoogleLoginRedirect", () => {
  it("is logged in when the backend sends result=success", () => {
    expect(readGoogleLoginRedirect({ result: "success" })).toEqual({ kind: "loggedIn" });
  });

  it.each([
    ["cancelled", "Du hast die Anmeldung mit Google abgebrochen."],
    [
      "emailNotVerified",
      "Google hat deine E-Mail-Adresse noch nicht bestätigt. Bestätige sie bei Google oder melde dich mit E-Mail-Adresse und Passwort an.",
    ],
    [
      "tooManyRequests",
      "Zu viele Anmeldeversuche. Bitte warte einen Moment und versuche es dann noch einmal.",
    ],
    ["failed", GOOGLE_LOGIN_FAILED],
  ])("explains the reason %s in German", (reason, message) => {
    expect(readGoogleLoginRedirect({ error: reason })).toEqual({ kind: "failed", message });
  });

  it("falls back to the generic message for a reason it does not know", () => {
    expect(readGoogleLoginRedirect({ error: "somethingNew" })).toEqual({
      kind: "failed",
      message: GOOGLE_LOGIN_FAILED,
    });
  });

  it("trusts the error over a success that comes with it", () => {
    expect(readGoogleLoginRedirect({ result: "success", error: "cancelled" }).kind).toBe("failed");
  });

  it.each([
    ["nothing", {}],
    ["another result", { result: "maybe" }],
    ["a result given twice", { result: ["success", "success"] }],
    ["an error given twice", { error: ["cancelled", "failed"] }],
  ])("is not a redirect from Google with %s", (_, query) => {
    expect(readGoogleLoginRedirect(query)).toEqual({ kind: "notFromGoogle" });
  });
});
