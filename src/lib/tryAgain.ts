const TEMPORARY_STATUSES = new Set([500, 502, 503, 504]);
const TRIES_AFTER_FIRST_FAILURE = 3;
const FIRST_PAUSE_MS = 1000;

export class TemporaryFailure extends Error {
  override name = "TemporaryFailure";
}

export function isTemporaryStatus(status: number): boolean {
  return TEMPORARY_STATUSES.has(status);
}

export function mayTryAgain(failureCount: number, error: unknown): boolean {
  return error instanceof TemporaryFailure && failureCount < TRIES_AFTER_FIRST_FAILURE;
}

export function pauseBeforeTryingAgain(failureCount: number): number {
  return FIRST_PAUSE_MS * 2 ** failureCount;
}
