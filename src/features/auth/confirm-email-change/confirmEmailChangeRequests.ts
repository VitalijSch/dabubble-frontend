import { type Api, askBackend } from "@/lib/api";

import type { EmailLink, EmailLinkResult } from "../session/emailLink";

export const CONFIRM_EMAIL_CHANGE_FAILED =
  "Deine neue E-Mail-Adresse konnte gerade nicht bestätigt werden. Bitte versuche es in einem Moment noch einmal.";

export async function confirmEmailChange(api: Api, link: EmailLink): Promise<EmailLinkResult> {
  const answer = await askBackend(
    () => api.POST("/api/v1/me/email/confirm/", { body: link }),
    CONFIRM_EMAIL_CHANGE_FAILED,
  );
  switch (answer.kind) {
    case "accepted":
      return { ok: true };
    case "invalid":
      return { ok: false, message: CONFIRM_EMAIL_CHANGE_FAILED };
    case "refused":
    case "failed":
      return { ok: false, message: answer.message };
  }
}
