export const SESSION_COOKIE = "dabubble_session";

export const LOGIN_PATH = "/login";
export const HOME_PATH = "/";
export const SIGN_UP_PATH = "/sign-up";
export const AVATAR_PATH = `${SIGN_UP_PATH}/avatar`;
export const IMPRINT_PATH = "/impressum";
export const PRIVACY_POLICY_PATH = "/datenschutz";

const GUEST_ONLY_PATHS = [LOGIN_PATH, SIGN_UP_PATH];

const PUBLIC_PATHS = [IMPRINT_PATH, PRIVACY_POLICY_PATH];

function isUnderAnyOf(pathname: string, paths: string[]): boolean {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function getAuthRedirect(pathname: string, isLoggedIn: boolean): string | undefined {
  if (isUnderAnyOf(pathname, PUBLIC_PATHS)) return undefined;
  if (isUnderAnyOf(pathname, GUEST_ONLY_PATHS)) return isLoggedIn ? HOME_PATH : undefined;
  return isLoggedIn ? undefined : LOGIN_PATH;
}

export function showsSignUpPrompt(pathname: string): boolean {
  return !isUnderAnyOf(pathname, [SIGN_UP_PATH]);
}
