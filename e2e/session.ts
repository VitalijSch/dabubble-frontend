import type { BrowserContext } from "@playwright/test";

export const SESSION_COOKIE = "dabubble_session";

export async function logIn(context: BrowserContext, baseURL: string | undefined) {
  if (baseURL === undefined) throw new Error("playwright.config.ts must set a baseURL");
  await context.addCookies([{ name: SESSION_COOKIE, value: "test", url: baseURL }]);
}
