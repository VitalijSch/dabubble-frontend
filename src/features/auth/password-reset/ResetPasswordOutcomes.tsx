import Link from "next/link";

import { BackLink } from "@/components/BackLink";
import { Card } from "@/components/Card";
import { primaryButton, primaryButtonLink } from "@/components/styles";

import type { EmailLink } from "../session/emailLink";
import { FormMessage } from "../form/FormMessage";
import { type NewPasswordOutcomes, ResetPasswordForm } from "./ResetPasswordForm";
import { FORGOT_PASSWORD_PATH, LOGIN_PATH } from "../session/routing";

const TITLE = "Passwort zurücksetzen";

export function ResetPasswordCard(props: { link: EmailLink } & NewPasswordOutcomes) {
  return (
    <Card title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <ResetPasswordForm {...props} />
    </Card>
  );
}

export function CheckingLinkCard() {
  return (
    <Card title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir prüfen deinen Link …
      </p>
    </Card>
  );
}

export function UnusableLinkCard() {
  return (
    <Card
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
    </Card>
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
    <Card title={TITLE} layout="slimForm" backLink={<BackToLogin />}>
      <FormMessage spacing="mt-8 justify-center text-center">{message}</FormMessage>
      <div className="mt-[15px] flex justify-end">
        <button type="button" onClick={onCheckAgain} className={primaryButton}>
          Erneut versuchen
        </button>
      </div>
    </Card>
  );
}

function BackToLogin() {
  return <BackLink href={LOGIN_PATH} />;
}
