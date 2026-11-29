"use client";

import { FailedCard, VerifiedCard, VerifyingCard } from "./EmailVerificationOutcomes";
import { useEmailVerification } from "./useEmailVerification";
import type { VerificationLink } from "./verificationLink";

export function EmailVerificationCard({ link }: { link: VerificationLink }) {
  const verification = useEmailVerification(link);
  switch (verification.kind) {
    case "verifying":
      return <VerifyingCard />;
    case "verified":
      return <VerifiedCard />;
    case "failed":
      return <FailedCard message={verification.message} />;
  }
}
