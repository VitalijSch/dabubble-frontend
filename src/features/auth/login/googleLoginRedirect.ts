import { z } from "zod";

import type { PageQuery } from "../session/pageQuery";

export const GOOGLE_LOGIN_FAILED =
  "Die Anmeldung mit Google hat leider nicht geklappt. Bitte versuche es in einem Moment noch einmal.";

export type GoogleLoginRedirect =
  { kind: "loggedIn" } | { kind: "failed"; message: string } | { kind: "notFromGoogle" };

const failureReasonSchema = z.enum(["cancelled", "emailNotVerified", "tooManyRequests", "failed"]);

type FailureReason = z.infer<typeof failureReasonSchema>;

const MESSAGE_OF_REASON: Record<FailureReason, string> = {
  cancelled: "Du hast die Anmeldung mit Google abgebrochen.",
  emailNotVerified:
    "Google hat deine E-Mail-Adresse noch nicht bestätigt. Bestätige sie bei Google oder melde dich mit E-Mail-Adresse und Passwort an.",
  tooManyRequests:
    "Zu viele Anmeldeversuche. Bitte warte einen Moment und versuche es dann noch einmal.",
  failed: GOOGLE_LOGIN_FAILED,
};

const failedRedirectSchema = z.object({ error: z.string() });

const loggedInRedirectSchema = z.object({ result: z.literal("success") });

export function readGoogleLoginRedirect(query: PageQuery): GoogleLoginRedirect {
  const failure = failedRedirectSchema.safeParse(query);
  if (failure.success) return { kind: "failed", message: explainFailure(failure.data.error) };
  if (loggedInRedirectSchema.safeParse(query).success) return { kind: "loggedIn" };
  return { kind: "notFromGoogle" };
}

function explainFailure(error: string): string {
  const reason = failureReasonSchema.safeParse(error);
  return reason.success ? MESSAGE_OF_REASON[reason.data] : GOOGLE_LOGIN_FAILED;
}
