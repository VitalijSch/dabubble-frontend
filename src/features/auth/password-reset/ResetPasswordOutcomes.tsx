import Link from "next/link";

import { AuthCard } from "@/components/AuthCard";
import { BackLink } from "@/components/BackLink";
import { primaryButton, primaryButtonLink } from "@/components/styles";

import type { EmailLink } from "../session/emailLink";
import { FormMessage } from "../form/FormMessage";
import { type NewPasswordOutcomes, ResetPasswordForm } from "./ResetPasswordForm";
import { FORGOT_PASSWORD_PATH, LOGIN_PATH } from "../session/routing";

const TITLE = "Passwort zurücksetzen";

export function ResetPasswordCard(props: { link: EmailLink } & NewPasswordOutcomes) {
  return (
    <AuthCard title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <ResetPasswordForm {...props} />
    </AuthCard>
  );
}

export function CheckingLinkCard() {
  return (
    <AuthCard title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir prüfen deinen Link …
      </p>
    </AuthCard>
  );
}

export function UnusableLinkCard() {
  return (
    <AuthCard
      title="Link ungültig"
      layout="slimForm"
      description="Dieser Link ist ungültig, abgelaufen oder wurde bereits verwendet. Fordere einfach einen neuen an."
      backLink={<BackToLogin />}
    >
      <div className="flex justify-end">
        <Link href={FORGOT_PASSWORD_PATH} className={primaryButtonLink}>
          Neuen Link anfordern
        </Link>
      </div>
    </AuthCard>
  );
}

export function CheckFailedCard({
  message,
  onCheckAgain,
}: {
  message: string;
  onCheckAgain: () => void;
}) {
  return (
    <AuthCard title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <FormMessage spacing="mt-8 justify-center text-center">{message}</FormMessage>
      <div className="mt-[15px] flex justify-end">
        <button type="button" onClick={onCheckAgain} className={primaryButton}>
          Erneut versuchen
        </button>
      </div>
    </AuthCard>
  );
}

function BackToLogin() {
  return <BackLink href={LOGIN_PATH} />;
}
