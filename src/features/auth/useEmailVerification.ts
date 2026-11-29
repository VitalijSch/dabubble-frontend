import { useEffect, useState } from "react";

import { api } from "@/lib/api";

import type { VerificationLink } from "./verificationLink";
import { type VerifyEmailResult, verifyEmailOncePerLink } from "./verifyEmailRequests";

export type EmailVerification =
  { kind: "verifying" } | { kind: "verified" } | { kind: "failed"; message: string };

const VERIFYING: EmailVerification = { kind: "verifying" };

const verifyEmailOnce = verifyEmailOncePerLink(api);

export function useEmailVerification({ uid, token }: VerificationLink): EmailVerification {
  const [verification, setVerification] = useState(VERIFYING);

  useEffect(() => {
    let isStillWanted = true;
    void verifyEmailOnce({ uid, token }).then((result) => {
      if (isStillWanted) setVerification(verificationAfter(result));
    });
    return () => {
      isStillWanted = false;
    };
  }, [uid, token]);

  return verification;
}

function verificationAfter(result: VerifyEmailResult): EmailVerification {
  return result.ok ? { kind: "verified" } : { kind: "failed", message: result.message };
}
