export type NoticeTiming = { backgroundFadeMs: number; slideInMs: number; readingTimeMs: number };

export const ACCOUNT_CREATED_TIMING: NoticeTiming = {
  backgroundFadeMs: 300,
  slideInMs: 1000,
  readingTimeMs: 2700,
};

export const EMAIL_SENT_TIMING: NoticeTiming = {
  backgroundFadeMs: 300,
  slideInMs: 600,
  readingTimeMs: 1600,
};

export function visibleMsOf({ backgroundFadeMs, slideInMs, readingTimeMs }: NoticeTiming): number {
  return backgroundFadeMs + slideInMs + readingTimeMs;
}
