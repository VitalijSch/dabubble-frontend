import { describe, expect, it } from "vitest";

import { getAuthRedirect, showsSignUpPrompt } from "./routing";

const pageAt = (address: string) => new URL(address, "http://dabubble.test");

const EMAIL_LINK = "/verify-email?uid=MQ&token=cz8k1x-0f3b5c7d9e1a2b4c6d8e";
const EMAIL_CHANGE_LINK = "/confirm-email-change?uid=MQ&token=cz8k1x-0f3b5c7d9e1a2b4c6d8e";

describe("getAuthRedirect", () => {
  describe("guest", () => {
    it("is sent from the main page to the login page", () => {
      expect(getAuthRedirect(pageAt("/"), false)).toBe("/login");
    });

    it("is sent from any other app page to the login page", () => {
      expect(getAuthRedirect(pageAt("/channels/general"), false)).toBe("/login");
    });

    it("may see the auth pages", () => {
      expect(getAuthRedirect(pageAt("/login"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/sign-up"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/sign-up/avatar"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/forgot-password"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/reset-password"), false)).toBeUndefined();
    });

    it("may come back from Google", () => {
      expect(getAuthRedirect(pageAt("/login/google?result=success"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/login/google?error=cancelled"), false)).toBeUndefined();
    });

    it("may see the legal pages", () => {
      expect(getAuthRedirect(pageAt("/imprint"), false)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/privacy-policy"), false)).toBeUndefined();
    });

    it("may open the verify-email page through the link from the email", () => {
      expect(getAuthRedirect(pageAt(EMAIL_LINK), false)).toBeUndefined();
    });

    it("is sent to the login page when opening the verify-email page without the link", () => {
      expect(getAuthRedirect(pageAt("/verify-email"), false)).toBe("/login");
      expect(getAuthRedirect(pageAt("/verify-email?uid=MQ"), false)).toBe("/login");
      expect(getAuthRedirect(pageAt("/verify-email?token=abc"), false)).toBe("/login");
    });

    it("may open the confirm-email-change page through the link from the email", () => {
      expect(getAuthRedirect(pageAt(EMAIL_CHANGE_LINK), false)).toBeUndefined();
    });

    it("is sent to the login page when opening the confirm-email-change page without the link", () => {
      expect(getAuthRedirect(pageAt("/confirm-email-change"), false)).toBe("/login");
      expect(getAuthRedirect(pageAt("/confirm-email-change?uid=MQ"), false)).toBe("/login");
    });
  });

  describe("logged-in user", () => {
    it("may see the main page and other app pages", () => {
      expect(getAuthRedirect(pageAt("/"), true)).toBeUndefined();
      expect(getAuthRedirect(pageAt("/channels/general"), true)).toBeUndefined();
    });

    it("is sent from the auth pages to the main page", () => {
      expect(getAuthRedirect(pageAt("/login"), true)).toBe("/");
      expect(getAuthRedirect(pageAt("/sign-up"), true)).toBe("/");
      expect(getAuthRedirect(pageAt("/sign-up/avatar"), true)).toBe("/");
      expect(getAuthRedirect(pageAt("/forgot-password"), true)).toBe("/");
      expect(getAuthRedirect(pageAt("/reset-password"), true)).toBe("/");
      expect(getAuthRedirect(pageAt("/login/google?result=success"), true)).toBe("/");
    });

    it("may see the legal pages", () => {
      expect(getAuthRedirect(pageAt("/imprint"), true)).toBeUndefined();
    });

    it("may open the verify-email page through the link from the email", () => {
      expect(getAuthRedirect(pageAt(EMAIL_LINK), true)).toBeUndefined();
    });

    it("is sent to the main page when opening the verify-email page without the link", () => {
      expect(getAuthRedirect(pageAt("/verify-email"), true)).toBe("/");
    });

    it("may open the confirm-email-change page through the link from the email", () => {
      expect(getAuthRedirect(pageAt(EMAIL_CHANGE_LINK), true)).toBeUndefined();
    });

    it("is sent to the main page when opening the confirm-email-change page without the link", () => {
      expect(getAuthRedirect(pageAt("/confirm-email-change"), true)).toBe("/");
    });
  });

  it("does not treat look-alike paths as auth pages", () => {
    expect(getAuthRedirect(pageAt("/login-help"), false)).toBe("/login");
    expect(getAuthRedirect(pageAt("/verify-email-help?uid=MQ&token=abc"), false)).toBe("/login");
  });
});

describe("showsSignUpPrompt", () => {
  it("is shown on the login page", () => {
    expect(showsSignUpPrompt("/login")).toBe(true);
  });

  it("is hidden while signing up: on the sign-up page and when choosing the avatar", () => {
    expect(showsSignUpPrompt("/sign-up")).toBe(false);
    expect(showsSignUpPrompt("/sign-up/avatar")).toBe(false);
  });

  it("is hidden while the email address is being verified", () => {
    expect(showsSignUpPrompt("/verify-email")).toBe(false);
  });

  it("is hidden while a new email address is being confirmed", () => {
    expect(showsSignUpPrompt("/confirm-email-change")).toBe(false);
  });

  it("is hidden while asking for a new password", () => {
    expect(showsSignUpPrompt("/forgot-password")).toBe(false);
  });

  it("is hidden while choosing the new password", () => {
    expect(showsSignUpPrompt("/reset-password")).toBe(false);
  });

  it("is hidden while coming back from Google", () => {
    expect(showsSignUpPrompt("/login/google")).toBe(false);
  });

  it("is shown on look-alike paths", () => {
    expect(showsSignUpPrompt("/sign-up-help")).toBe(true);
  });
});
