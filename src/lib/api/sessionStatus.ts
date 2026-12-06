const NOT_LOGGED_IN_STATUSES = new Set([401, 403]);

export function isNotLoggedInStatus(status: number): boolean {
  return NOT_LOGGED_IN_STATUSES.has(status);
}
