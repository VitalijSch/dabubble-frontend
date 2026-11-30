import { describe, expect, it } from "vitest";

import { loggedInCookie } from "./loggedInCookie";
import { SESSION_COOKIE } from "./routing";

const TWO_WEEKS_IN_SECONDS = 1_209_600;

describe("loggedInCookie", () => {
  it("marks the whole app as logged in for as long as Django's session lasts", () => {
    expect(loggedInCookie("http:")).toBe(
      `${SESSION_COOKIE}=1; Path=/; Max-Age=${TWO_WEEKS_IN_SECONDS}; SameSite=Lax`,
    );
  });

  it("is only sent over HTTPS when the app runs on HTTPS", () => {
    expect(loggedInCookie("https:")).toMatch(/; Secure$/);
  });
});
