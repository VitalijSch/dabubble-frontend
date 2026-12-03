"use client";

import { api } from "@/lib/api";

import { confirmEmailChange } from "./confirmEmailChangeRequests";
import { ConfirmingCard, EmailChangedCard } from "./EmailChangeConfirmationOutcomes";
import { EmailLinkFailedCard } from "../card/EmailLinkFailedCard";
import { type EmailLink, sendOncePerLink } from "../session/emailLink";
import { useEmailLinkAnswer } from "../session/useEmailLinkAnswer";

const confirmEmailChangeOnce = sendOncePerLink((link) => confirmEmailChange(api, link));

type EmailChangeConfirmationCardProps = { link: EmailLink; isLoggedIn: boolean };

export function EmailChangeConfirmationCard({
  link,
  isLoggedIn,
}: EmailChangeConfirmationCardProps) {
  const answer = useEmailLinkAnswer(link, confirmEmailChangeOnce);
  switch (answer.kind) {
    case "waiting":
      return <ConfirmingCard />;
    case "accepted":
      return <EmailChangedCard isLoggedIn={isLoggedIn} />;
    case "failed":
      return <EmailLinkFailedCard message={answer.message} />;
  }
}
