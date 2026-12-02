import { describe, expect, it } from "vitest";

import {
  ACCOUNT_CREATED_TIMING,
  EMAIL_SENT_TIMING,
  PASSWORD_CHANGED_TIMING,
  visibleMsOf,
} from "./noticeTimings";

describe("visibleMsOf", () => {
  it("keeps a notice visible while the background fades, the box slides in and it is read", () => {
    expect(visibleMsOf({ backgroundFadeMs: 300, slideInMs: 1000, readingTimeMs: 2700 })).toBe(4000);
  });
});

describe("notice timings", () => {
  it("keeps the account-created notice for four seconds", () => {
    expect(visibleMsOf(ACCOUNT_CREATED_TIMING)).toBe(4000);
  });

  it("slides the email-sent notice in faster than the account-created notice", () => {
    expect(EMAIL_SENT_TIMING.slideInMs).toBeLessThan(ACCOUNT_CREATED_TIMING.slideInMs);
  });

  it("leaves for the login sooner after the email-sent notice, because it is shorter to read", () => {
    expect(visibleMsOf(EMAIL_SENT_TIMING)).toBeLessThan(visibleMsOf(ACCOUNT_CREATED_TIMING));
  });

  it("plays the password-changed notice like the email-sent notice", () => {
    expect(PASSWORD_CHANGED_TIMING).toEqual(EMAIL_SENT_TIMING);
  });
});
