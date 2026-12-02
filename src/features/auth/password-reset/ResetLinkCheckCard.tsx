"use client";

import type { EmailLink } from "../session/emailLink";
import { CheckFailedCard, CheckingLinkCard, UnusableLinkCard } from "./ResetPasswordOutcomes";
import { SetNewPassword } from "./SetNewPassword";
import { useResetLinkCheck } from "./useResetLinkCheck";

export function ResetLinkCheckCard({ link }: { link: EmailLink }) {
  const { check, checkAgain, showLinkUnusable } = useResetLinkCheck(link);
  switch (check.kind) {
    case "checking":
      return <CheckingLinkCard />;
    case "usable":
      return <SetNewPassword link={link} onLinkUnusable={showLinkUnusable} />;
    case "unusable":
      return <UnusableLinkCard />;
    case "failed":
      return <CheckFailedCard message={check.message} onCheckAgain={checkAgain} />;
  }
}
