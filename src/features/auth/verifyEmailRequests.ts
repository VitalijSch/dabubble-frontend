import { type Api, askBackend } from "@/lib/api";

import { keyOfLink, type VerificationLink } from "./verificationLink";

export const VERIFY_EMAIL_FAILED =
  "Deine E-Mail-Adresse konnte gerade nicht bestätigt werden. Bitte versuche es in einem Moment noch einmal.";

export type VerifyEmailResult = { ok: true } | { ok: false; message: string };

export async function verifyEmail(api: Api, link: VerificationLink): Promise<VerifyEmailResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/auth/verify-email/", { body: link }),
    VERIFY_EMAIL_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "invalid":
      return { ok: false, message: VERIFY_EMAIL_FAILED };
    case "refused":
    case "failed":
      return { ok: false, message: answer.message };
  }
}

export function verifyEmailOncePerLink(api: Api) {
  const verificationOfLink = new Map<string, Promise<VerifyEmailResult>>();
  return function startOrJoinVerification(link: VerificationLink): Promise<VerifyEmailResult> {
    const key = keyOfLink(link);
    const verification = verificationOfLink.get(key) ?? verifyEmail(api, link);
    verificationOfLink.set(key, verification);
    return verification;
  };
}
