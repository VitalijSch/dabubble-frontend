import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createBackendQueryClient } from "./backendQueryClient";
import { TemporaryFailure } from "./tryAgain";

const PROFILE = { fullName: "Frederik Beck" };
const ALL_PAUSES_MS = 1000 + 2000 + 4000;
const JUST_BEFORE_FIRST_PAUSE_ENDS_MS = 999;
const FIRST_PAUSE_MS = 1000;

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
    await vi.advanceTimersByTimeAsync(ALL_PAUSES_MS);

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

  it("gives up after three more tries", async () => {
    const load = loadFailingTimes(Infinity, unreachable);

    const result = fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(ALL_PAUSES_MS);

    expect(await result).toBeInstanceOf(TemporaryFailure);
    expect(load).toHaveBeenCalledTimes(4);
  });

  it("does not try a final failure again", async () => {
    const load = loadFailingTimes(Infinity, () => new Error("Unexpected answer."));

    const result = fetchProfileWith(load);
    await vi.advanceTimersByTimeAsync(ALL_PAUSES_MS);

    expect(await result).toBeInstanceOf(Error);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
