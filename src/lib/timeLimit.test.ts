import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { signalWithTimeLimit } from "./timeLimit";

const TIME_LIMIT_MS = 10_000;
const JUST_BEFORE_THE_LIMIT_MS = TIME_LIMIT_MS - 1;

describe("signalWithTimeLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stays open until the time limit is reached", () => {
    const signal = signalWithTimeLimit(new AbortController().signal, TIME_LIMIT_MS);

    vi.advanceTimersByTime(JUST_BEFORE_THE_LIMIT_MS);

    expect(signal.aborted).toBe(false);
  });

  it("gives up when the time limit is reached", () => {
    const signal = signalWithTimeLimit(new AbortController().signal, TIME_LIMIT_MS);

    vi.advanceTimersByTime(TIME_LIMIT_MS);

    expect(signal.aborted).toBe(true);
  });

  it("gives up at once when the caller cancels", () => {
    const caller = new AbortController();
    const signal = signalWithTimeLimit(caller.signal, TIME_LIMIT_MS);

    caller.abort();

    expect(signal.aborted).toBe(true);
  });
});
