import { type Api, askBackend } from "@/lib/api";

import { fetchCsrfCookie } from "../session/csrfCookie";

export const LOG_OUT_FAILED =
  "Das Abmelden hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

export type LogOutResult = { ok: true } | { ok: false; message: string };

const FAILED: LogOutResult = { ok: false, message: LOG_OUT_FAILED };

export async function logOut(api: Api): Promise<LogOutResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return FAILED;
  return sendLogOut(api);
}

async function sendLogOut(api: Api): Promise<LogOutResult> {
  const answer = await askBackend(() => api.POST("/api/v1/auth/logout/"), LOG_OUT_FAILED);
  return answer.kind === "accepted" ? { ok: true } : FAILED;
}
