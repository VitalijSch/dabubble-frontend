import { SESSION_COOKIE } from "./routing";

export type Account = "member" | "guest";

const SECONDS_PER_DAY = 24 * 60 * 60;
const SESSION_LASTS_SECONDS: Record<Account, number> = {
  member: 14 * SECONDS_PER_DAY,
  guest: SECONDS_PER_DAY,
};
const HTTPS = "https:";

export function rememberLoggedIn(account: Account) {
  document.cookie = loggedInCookie(account, window.location.protocol);
}

export function loggedInCookie(account: Account, protocol: string): string {
  const cookie = `${SESSION_COOKIE}=1; Path=/; Max-Age=${SESSION_LASTS_SECONDS[account]}; SameSite=Lax`;
  return protocol === HTTPS ? `${cookie}; Secure` : cookie;
}

export function forgetLoggedIn() {
  document.cookie = loggedOutCookie();
}

export function loggedOutCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
