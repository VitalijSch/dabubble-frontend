import { type Api, askBackend } from "@/lib/api";

import type { EmailLink, EmailLinkResult } from "../session/emailLink";

export const VERIFY_EMAIL_FAILED =
  "Deine E-Mail-Adresse konnte gerade nicht bestätigt werden. Bitte versuche es in einem Moment noch einmal.";

export async function verifyEmail(api: Api, link: EmailLink): Promise<EmailLinkResult> {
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
