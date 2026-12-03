import { askBackend } from "./askBackend";
import { type Api } from "./client";

const CSRF_COOKIE_FAILED = "Das Sicherheits-Cookie konnte nicht geladen werden.";

export async function fetchCsrfCookie(api: Api): Promise<boolean> {
  const answer = await askBackend(() => api.GET("/api/v1/auth/csrf/"), CSRF_COOKIE_FAILED);
  return answer.kind === "accepted";
}
