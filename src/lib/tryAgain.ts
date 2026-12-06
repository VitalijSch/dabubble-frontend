export const RECONNECTING_NOTICE = "Verbindung wird wiederhergestellt…";
export const NO_CONNECTION_NOTICE = "Keine Verbindung zum Server. Wir versuchen es weiter…";

const TEMPORARY_STATUSES = new Set([500, 502, 503, 504]);
const QUICK_TRIES = 4;
const FIRST_PAUSE_MS = 1000;
const LONGEST_PAUSE_MS = 30_000;

export class TemporaryFailure extends Error {
  override name = "TemporaryFailure";
}

export function isTemporaryStatus(status: number): boolean {
  return TEMPORARY_STATUSES.has(status);
}

export function mayTryAgain(_failureCount: number, error: unknown): boolean {
  return error instanceof TemporaryFailure;
}

export function pauseBeforeTryingAgain(failureCount: number): number {
  return Math.min(FIRST_PAUSE_MS * 2 ** failureCount, LONGEST_PAUSE_MS);
}

export function hasFailedEveryQuickTry(failureCount: number): boolean {
  return failureCount >= QUICK_TRIES;
}
