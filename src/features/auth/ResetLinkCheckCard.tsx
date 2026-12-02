"use client";

import type { EmailLink } from "./emailLink";
import {
  CheckFailedCard,
  CheckingLinkCard,
  ResetPasswordCard,
  UnusableLinkCard,
} from "./ResetPasswordOutcomes";
import { useResetLinkCheck } from "./useResetLinkCheck";

export function ResetLinkCheckCard({ link }: { link: EmailLink }) {
  const { check, checkAgain } = useResetLinkCheck(link);
  switch (check.kind) {
    case "checking":
      return <CheckingLinkCard />;
    case "usable":
      return <ResetPasswordCard />;
    case "unusable":
      return <UnusableLinkCard />;
    case "failed":
      return <CheckFailedCard message={check.message} onCheckAgain={checkAgain} />;
  }
}
