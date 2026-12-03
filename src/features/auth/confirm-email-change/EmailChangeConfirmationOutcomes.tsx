import { Card } from "@/components/Card";

import { GoToAppLink } from "../card/GoToAppLink";
import { GoToLoginLink } from "../card/GoToLoginLink";

export function ConfirmingCard() {
  return (
    <Card title="Neue E-Mail-Adresse bestätigen">
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir bestätigen deine neue E-Mail-Adresse …
      </p>
    </Card>
  );
}

export function EmailChangedCard({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <Card
      title="E-Mail-Adresse geändert"
      description="Ab jetzt meldest du dich mit deiner neuen E-Mail-Adresse an. Dein Passwort bleibt gleich."
    >
      <NextStepLink isLoggedIn={isLoggedIn} />
    </Card>
  );
}

function NextStepLink({ isLoggedIn }: { isLoggedIn: boolean }) {
  return isLoggedIn ? <GoToAppLink /> : <GoToLoginLink />;
}
