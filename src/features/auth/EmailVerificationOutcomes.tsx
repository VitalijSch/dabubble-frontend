import Link from "next/link";

import { AuthCard } from "./AuthCard";
import { FormMessage } from "./FormMessage";
import { LOGIN_PATH } from "./routing";
import { primaryButtonLink } from "./styles";

export function VerifyingCard() {
  return (
    <AuthCard title="E-Mail-Adresse bestätigen">
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir bestätigen deine E-Mail-Adresse …
      </p>
    </AuthCard>
  );
}

export function VerifiedCard() {
  return (
    <AuthCard
      title="E-Mail-Adresse bestätigt"
      description="Dein Konto ist jetzt aktiv. Melde dich mit deiner E-Mail-Adresse und deinem Passwort an."
    >
      <GoToLoginLink />
    </AuthCard>
  );
}

export function FailedCard({ message }: { message: string }) {
  return (
    <AuthCard title="Bestätigung fehlgeschlagen">
      <FormMessage spacing="mt-8 justify-center text-center">{message}</FormMessage>
      <GoToLoginLink />
    </AuthCard>
  );
}

function GoToLoginLink() {
  return (
    <div className="flex justify-end">
      <Link href={LOGIN_PATH} className={primaryButtonLink}>
        Zur Anmeldung
      </Link>
    </div>
  );
}
