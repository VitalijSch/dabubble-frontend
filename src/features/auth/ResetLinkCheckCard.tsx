"use client";

import { useRouter } from "next/navigation";

import type { EmailLink } from "./emailLink";
import {
  CheckFailedCard,
  CheckingLinkCard,
  ResetPasswordCard,
  UnusableLinkCard,
} from "./ResetPasswordOutcomes";
import { LOGIN_PATH } from "./routing";
import { useResetLinkCheck } from "./useResetLinkCheck";

export function ResetLinkCheckCard({ link }: { link: EmailLink }) {
  const router = useRouter();
  const { check, checkAgain, showLinkUnusable } = useResetLinkCheck(link);
  const goToLogin = () => router.replace(LOGIN_PATH);
  switch (check.kind) {
    case "checking":
      return <CheckingLinkCard />;
    case "usable":
      return (
        <ResetPasswordCard
          link={link}
          onPasswordChanged={goToLogin}
          onLinkUnusable={showLinkUnusable}
        />
      );
    case "unusable":
      return <UnusableLinkCard />;
    case "failed":
      return <CheckFailedCard message={check.message} onCheckAgain={checkAgain} />;
  }
}
