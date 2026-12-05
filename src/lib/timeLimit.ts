export function signalWithTimeLimit(signal: AbortSignal, timeLimitMs: number): AbortSignal {
  const timeUp = new AbortController();
  setTimeout(() => timeUp.abort(), timeLimitMs);
  return AbortSignal.any([signal, timeUp.signal]);
}
