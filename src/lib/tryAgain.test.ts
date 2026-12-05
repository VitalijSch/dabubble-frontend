import { describe, expect, it } from "vitest";

import {
  hasFailedEveryQuickTry,
  isTemporaryStatus,
  mayTryAgain,
  pauseBeforeTryingAgain,
  TemporaryFailure,
} from "./tryAgain";

const UNREACHABLE = new TemporaryFailure("The backend could not be reached.");

describe("isTemporaryStatus", () => {
  it.each([500, 502, 503, 504])("counts %i as a temporary server problem", (status) => {
    expect(isTemporaryStatus(status)).toBe(true);
  });

  it.each([200, 400, 401, 403, 404, 429, 501])("counts %i as a final answer", (status) => {
    expect(isTemporaryStatus(status)).toBe(false);
  });
});

describe("mayTryAgain", () => {
  it.each([0, 3, 4, 100])("tries again after %i earlier failures", (failureCount) => {
    expect(mayTryAgain(failureCount, UNREACHABLE)).toBe(true);
  });

  it("never tries again after a failure that is not temporary", () => {
    expect(mayTryAgain(0, new Error("Unexpected answer."))).toBe(false);
  });
});

describe("pauseBeforeTryingAgain", () => {
  it("doubles the pause from 1 second up to 16 seconds", () => {
    expect([0, 1, 2, 3, 4].map(pauseBeforeTryingAgain)).toEqual([1000, 2000, 4000, 8000, 16000]);
  });

  it.each([5, 6, 50])("waits at most 30 seconds after %i failures", (failureCount) => {
    expect(pauseBeforeTryingAgain(failureCount)).toBe(30_000);
  });
});

describe("hasFailedEveryQuickTry", () => {
  it.each([0, 1, 2, 3])("is still in the quick tries after %i failures", (failureCount) => {
    expect(hasFailedEveryQuickTry(failureCount)).toBe(false);
  });

  it.each([4, 5, 50])("has failed every quick try after %i failures", (failureCount) => {
    expect(hasFailedEveryQuickTry(failureCount)).toBe(true);
  });
});
