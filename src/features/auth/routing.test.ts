import { describe, expect, it } from "vitest";

import { getAuthRedirect, showsSignUpPrompt } from "./routing";

describe("getAuthRedirect", () => {
  describe("guest", () => {
    it("is sent from the main page to the login page", () => {
      expect(getAuthRedirect("/", false)).toBe("/login");
    });

    it("is sent from any other app page to the login page", () => {
      expect(getAuthRedirect("/channels/general", false)).toBe("/login");
    });

    it("may see the auth pages", () => {
      expect(getAuthRedirect("/login", false)).toBeUndefined();
      expect(getAuthRedirect("/sign-up", false)).toBeUndefined();
      expect(getAuthRedirect("/sign-up/avatar", false)).toBeUndefined();
    });

    it("may see the legal pages", () => {
      expect(getAuthRedirect("/impressum", false)).toBeUndefined();
      expect(getAuthRedirect("/datenschutz", false)).toBeUndefined();
    });
  });

  describe("logged-in user", () => {
    it("may see the main page and other app pages", () => {
      expect(getAuthRedirect("/", true)).toBeUndefined();
      expect(getAuthRedirect("/channels/general", true)).toBeUndefined();
    });

    it("is sent from the auth pages to the main page", () => {
      expect(getAuthRedirect("/login", true)).toBe("/");
      expect(getAuthRedirect("/sign-up", true)).toBe("/");
      expect(getAuthRedirect("/sign-up/avatar", true)).toBe("/");
    });

    it("may see the legal pages", () => {
      expect(getAuthRedirect("/impressum", true)).toBeUndefined();
    });
  });

  it("does not treat look-alike paths as auth pages", () => {
    expect(getAuthRedirect("/login-help", false)).toBe("/login");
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

  it("is shown on look-alike paths", () => {
    expect(showsSignUpPrompt("/sign-up-help")).toBe(true);
  });
});
