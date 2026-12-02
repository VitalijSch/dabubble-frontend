import { AuthCard } from "../card/AuthCard";
import { FormMessage } from "../form/FormMessage";
import { GoToLoginLink } from "../card/GoToLoginLink";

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
