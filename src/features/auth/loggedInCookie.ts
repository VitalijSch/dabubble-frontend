import { SESSION_COOKIE } from "./routing";

const DJANGO_SESSION_LASTS_SECONDS = 14 * 24 * 60 * 60;
const HTTPS = "https:";

export function rememberLoggedIn() {
  document.cookie = loggedInCookie(window.location.protocol);
}

export function loggedInCookie(protocol: string): string {
  const cookie = `${SESSION_COOKIE}=1; Path=/; Max-Age=${DJANGO_SESSION_LASTS_SECONDS}; SameSite=Lax`;
  return protocol === HTTPS ? `${cookie}; Secure` : cookie;
}
