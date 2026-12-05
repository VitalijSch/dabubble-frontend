import { MutationObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createBackendQueryClient } from "./backendQueryClient";
import { TemporaryFailure } from "./tryAgain";

const PROFILE = { fullName: "Frederik Beck" };
const JUST_BEFORE_FIRST_PAUSE_ENDS_MS = 999;
const FIRST_PAUSE_MS = 1000;
const PAUSES_UP_TO_SIXTEEN_SECONDS_MS = 1000 + 2000 + 4000 + 8000 + 16000;
const LONGEST_PAUSE_MS = 30_000;
const FAILURES_BEYOND_THE_QUICK_TRIES = 10;

function loadFailingTimes(failures: number, failure: () => Error) {
  let calls = 0;
  const load = vi.fn(async () => {
    calls += 1;
    if (calls <= failures) throw failure();
    return PROFILE;
  });
  return load;
}

const unreachable = () => new TemporaryFailure("The backend could not be reached.");

function fetchProfileWith(load: () => Promise<typeof PROFILE>) {
  const queryClient = createBackendQueryClient();
  return queryClient
    .fetchQuery({ queryKey: ["profile"], queryFn: load })
    .catch((error: unknown) => error);
}

describe("createBackendQueryClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("tries a temporary failure again and returns the later answer", async () => {
    const load = loadFailingTimes(2, unreachable);

    const result = fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(PAUSES_UP_TO_SIXTEEN_SECONDS_MS);

    expect(await result).toEqual(PROFILE);
  });

  it("waits one second before the first new try", async () => {
    const load = loadFailingTimes(1, unreachable);

    void fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(JUST_BEFORE_FIRST_PAUSE_ENDS_MS);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(FIRST_PAUSE_MS - JUST_BEFORE_FIRST_PAUSE_ENDS_MS);

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("keeps trying a temporary failure every 30 seconds after the quick tries", async () => {
    const load = loadFailingTimes(FAILURES_BEYOND_THE_QUICK_TRIES, unreachable);
    const pausesAfterSixteenSeconds = FAILURES_BEYOND_THE_QUICK_TRIES - 5;

    const result = fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(PAUSES_UP_TO_SIXTEEN_SECONDS_MS);
    await vi.advanceTimersByTimeAsync(pausesAfterSixteenSeconds * LONGEST_PAUSE_MS);

    expect(await result).toEqual(PROFILE);
    expect(load).toHaveBeenCalledTimes(FAILURES_BEYOND_THE_QUICK_TRIES + 1);
  });

  it("does not try a final failure again", async () => {
    const load = loadFailingTimes(Infinity, () => new Error("Unexpected answer."));

    const result = fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(PAUSES_UP_TO_SIXTEEN_SECONDS_MS);

    expect(await result).toBeInstanceOf(Error);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("sends a change once, even when it fails for now", async () => {
    const save = loadFailingTimes(Infinity, unreachable);
    const saving = new MutationObserver(createBackendQueryClient(), { mutationFn: save });

    const result = saving.mutate().catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(PAUSES_UP_TO_SIXTEEN_SECONDS_MS);

    expect(await result).toBeInstanceOf(TemporaryFailure);
    expect(save).toHaveBeenCalledTimes(1);
  });
});
