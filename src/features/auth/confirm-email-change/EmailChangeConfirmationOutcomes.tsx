import { AuthCard } from "@/components/AuthCard";

import { GoToAppLink } from "../card/GoToAppLink";
import { GoToLoginLink } from "../card/GoToLoginLink";

export function ConfirmingCard() {
  return (
    <AuthCard title="Neue E-Mail-Adresse bestätigen">
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir bestätigen deine neue E-Mail-Adresse …
      </p>
    </AuthCard>
  );
}

export function EmailChangedCard({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <AuthCard
      title="E-Mail-Adresse geändert"
      description="Ab jetzt meldest du dich mit deiner neuen E-Mail-Adresse an. Dein Passwort bleibt gleich."
    >
      <NextStepLink isLoggedIn={isLoggedIn} />
    </AuthCard>
  );
}

function NextStepLink({ isLoggedIn }: { isLoggedIn: boolean }) {
  return isLoggedIn ? <GoToAppLink /> : <GoToLoginLink />;
}
