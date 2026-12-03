import { Card } from "@/components/Card";

import { GoToLoginLink } from "../card/GoToLoginLink";

export function VerifyingCard() {
  return (
    <Card title="E-Mail-Adresse bestätigen">
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir bestätigen deine E-Mail-Adresse …
      </p>
    </Card>
  );
}

export function VerifiedCard() {
  return (
    <Card
      title="E-Mail-Adresse bestätigt"
      description="Dein Konto ist jetzt aktiv. Melde dich mit deiner E-Mail-Adresse und deinem Passwort an."
    >
      <GoToLoginLink />
    </Card>
  );
}
