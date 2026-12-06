const NOT_LOGGED_IN_STATUSES = new Set([401, 403]);
const NOT_LOGGED_IN_CLOSE = 4401;

export function isNotLoggedInStatus(status: number): boolean {
  return NOT_LOGGED_IN_STATUSES.has(status);
}

export function isNotLoggedInClose(code: number): boolean {
  return code === NOT_LOGGED_IN_CLOSE;
}
