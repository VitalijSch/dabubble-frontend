"use client";

import { api } from "@/lib/api";

import { VerifiedCard, VerifyingCard } from "./EmailVerificationOutcomes";
import { verifyEmail } from "./verifyEmailRequests";
import { EmailLinkFailedCard } from "../card/EmailLinkFailedCard";
import { type EmailLink, sendOncePerLink } from "../session/emailLink";
import { useEmailLinkAnswer } from "../session/useEmailLinkAnswer";

const verifyEmailOnce = sendOncePerLink((link) => verifyEmail(api, link));

export function EmailVerificationCard({ link }: { link: EmailLink }) {
  const answer = useEmailLinkAnswer(link, verifyEmailOnce);
  switch (answer.kind) {
    case "waiting":
      return <VerifyingCard />;
    case "accepted":
      return <VerifiedCard />;
    case "failed":
      return <EmailLinkFailedCard message={answer.message} />;
  }
}
