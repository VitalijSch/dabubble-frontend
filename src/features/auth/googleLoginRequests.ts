import { type Api, askBackend } from "@/lib/api";

import { GOOGLE_LOGIN_FAILED } from "./googleLoginRedirect";

export type GoogleLoginConfirmation = { ok: true } | { ok: false; message: string };

export async function confirmGoogleLogin(api: Api): Promise<GoogleLoginConfirmation> {
  const answer = await askBackend(() => api.GET("/api/v1/me/"), GOOGLE_LOGIN_FAILED);
  if (answer.kind === "accepted") return { ok: true };
  return { ok: false, message: GOOGLE_LOGIN_FAILED };
}
