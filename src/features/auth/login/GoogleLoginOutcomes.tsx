import { Card } from "@/components/Card";

import { FormMessage } from "../form/FormMessage";
import { GoToLoginLink } from "../card/GoToLoginLink";

export function LoggingInWithGoogleCard() {
  return (
    <Card title="Anmeldung mit Google">
      <p role="status" className="mt-8 text-center text-xl leading-[1.2]">
        Einen Moment, wir melden dich an …
      </p>
    </Card>
  );
}

export function GoogleLoginFailedCard({ message }: { message: string }) {
  return (
    <Card title="Anmeldung mit Google fehlgeschlagen">
      <FormMessage spacing="mt-8 justify-center text-center">{message}</FormMessage>
      <GoToLoginLink />
    </Card>
  );
}
