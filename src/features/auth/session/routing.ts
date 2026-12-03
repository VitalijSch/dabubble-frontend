import { readEmailLink } from "./emailLink";

export const SESSION_COOKIE = "dabubble_session";

export const LOGIN_PATH = "/login";
export const HOME_PATH = "/";
export const SIGN_UP_PATH = "/sign-up";
export const AVATAR_PATH = `${SIGN_UP_PATH}/avatar`;
export const IMPRINT_PATH = "/imprint";
export const PRIVACY_POLICY_PATH = "/privacy-policy";
const VERIFY_EMAIL_PATH = "/verify-email";
const CONFIRM_EMAIL_CHANGE_PATH = "/confirm-email-change";
export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const RESET_PASSWORD_PATH = "/reset-password";
const GOOGLE_LOGIN_PATH = `${LOGIN_PATH}/google`;

const GUEST_ONLY_PATHS = [LOGIN_PATH, SIGN_UP_PATH, FORGOT_PASSWORD_PATH, RESET_PASSWORD_PATH];

const PUBLIC_PATHS = [IMPRINT_PATH, PRIVACY_POLICY_PATH];

const EMAIL_LINK_PATHS = [VERIFY_EMAIL_PATH, CONFIRM_EMAIL_CHANGE_PATH];

const PATHS_WITHOUT_SIGN_UP_PROMPT = [
  SIGN_UP_PATH,
  VERIFY_EMAIL_PATH,
  CONFIRM_EMAIL_CHANGE_PATH,
  GOOGLE_LOGIN_PATH,
  FORGOT_PASSWORD_PATH,
  RESET_PASSWORD_PATH,
];

type Page = { pathname: string; searchParams: URLSearchParams };

function isUnderAnyOf(pathname: string, paths: string[]): boolean {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function getAuthRedirect(
  { pathname, searchParams }: Page,
  isLoggedIn: boolean,
): string | undefined {
  if (EMAIL_LINK_PATHS.includes(pathname))
    return redirectWithoutEmailLink(searchParams, isLoggedIn);
  if (isUnderAnyOf(pathname, PUBLIC_PATHS)) return undefined;
  if (isUnderAnyOf(pathname, GUEST_ONLY_PATHS)) return isLoggedIn ? HOME_PATH : undefined;
  return isLoggedIn ? undefined : LOGIN_PATH;
}

function redirectWithoutEmailLink(searchParams: URLSearchParams, isLoggedIn: boolean) {
  const isOpenedThroughEmailLink = readEmailLink(Object.fromEntries(searchParams)).isLink;
  if (isOpenedThroughEmailLink) return undefined;
  return isLoggedIn ? HOME_PATH : LOGIN_PATH;
}

export function showsSignUpPrompt(pathname: string): boolean {
  return !isUnderAnyOf(pathname, PATHS_WITHOUT_SIGN_UP_PROMPT);
}
