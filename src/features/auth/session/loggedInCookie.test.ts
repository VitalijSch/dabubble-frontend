import { describe, expect, it } from "vitest";

import { loggedInCookie, loggedOutCookie } from "./loggedInCookie";
import { SESSION_COOKIE } from "./routing";

const TWO_WEEKS_IN_SECONDS = 1_209_600;
const ONE_DAY_IN_SECONDS = 86_400;

describe("loggedInCookie", () => {
  it("marks the whole app as logged in for as long as Django's session lasts", () => {
    expect(loggedInCookie("member", "http:")).toBe(
      `${SESSION_COOKIE}=1; Path=/; Max-Age=${TWO_WEEKS_IN_SECONDS}; SameSite=Lax`,
    );
  });

  it("marks a guest as logged in only for the guest's one day", () => {
    expect(loggedInCookie("guest", "http:")).toBe(
      `${SESSION_COOKIE}=1; Path=/; Max-Age=${ONE_DAY_IN_SECONDS}; SameSite=Lax`,
    );
  });

  it("is only sent over HTTPS when the app runs on HTTPS", () => {
    expect(loggedInCookie("member", "https:")).toMatch(/; Secure$/);
    expect(loggedInCookie("guest", "https:")).toMatch(/; Secure$/);
  });
});

describe("loggedOutCookie", () => {
  it("removes the logged-in mark from the whole app", () => {
    expect(loggedOutCookie()).toBe(`${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`);
  });
});
