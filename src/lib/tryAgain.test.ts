import { describe, expect, it } from "vitest";

import {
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
  it.each([0, 1, 2])("tries again after %i earlier failures", (failureCount) => {
    expect(mayTryAgain(failureCount, UNREACHABLE)).toBe(true);
  });

  it("stops after the third try again has failed too", () => {
    expect(mayTryAgain(3, UNREACHABLE)).toBe(false);
  });

  it("never tries again after a failure that is not temporary", () => {
    expect(mayTryAgain(0, new Error("Unexpected answer."))).toBe(false);
  });
});

describe("pauseBeforeTryingAgain", () => {
  it("waits 1 second, then 2, then 4", () => {
    expect([0, 1, 2].map(pauseBeforeTryingAgain)).toEqual([1000, 2000, 4000]);
  });
});
