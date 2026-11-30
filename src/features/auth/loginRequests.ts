import { type Api, askBackend, type Schema } from "@/lib/api";

import { explainFieldMessages } from "./backendMessages";
import { LOGIN_FIELDS, type LoginDetails, type LoginErrors } from "./loginChecks";

export const LOGIN_FAILED =
  "Die Anmeldung hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

export const GUEST_LOGIN_FAILED =
  "Der Gäste-Login hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

export type LoginResult =
  { ok: true } | { ok: false; fieldErrors: LoginErrors; formError?: string };

export type GuestLoginResult = { ok: true } | { ok: false; message: string };

export async function logIn(api: Api, details: LoginDetails): Promise<LoginResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return { ok: false, fieldErrors: {}, formError: LOGIN_FAILED };
  return sendLogin(api, details);
}

export async function logInAsGuest(api: Api): Promise<GuestLoginResult> {
  const hasCsrfCookie = await fetchCsrfCookie(api);
  if (!hasCsrfCookie) return { ok: false, message: GUEST_LOGIN_FAILED };
  return sendGuestLogin(api);
}

async function fetchCsrfCookie(api: Api): Promise<boolean> {
  const answer = await askBackend(() => api.GET("/api/v1/auth/csrf/"), LOGIN_FAILED);
  return answer.kind === "accepted";
}

async function sendLogin(api: Api, details: LoginDetails): Promise<LoginResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/auth/login/", { body: details }),
    LOGIN_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "invalid":
      return explainInvalidLogin(answer.errors);
    case "refused":
    case "failed":
      return { ok: false, fieldErrors: {}, formError: answer.message };
  }
}

function explainInvalidLogin(messages: Schema<"LoginValidationError">): LoginResult {
  return { ok: false, ...explainFieldMessages(messages, LOGIN_FIELDS, LOGIN_FAILED) };
}

async function sendGuestLogin(api: Api): Promise<GuestLoginResult> {
  const answer = await askBackend(() => api.POST("/api/v1/auth/guest-login/"), GUEST_LOGIN_FAILED);
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "failed":
      return { ok: false, message: answer.message };
    case "invalid":
    case "refused":
      return { ok: false, message: GUEST_LOGIN_FAILED };
  }
}
