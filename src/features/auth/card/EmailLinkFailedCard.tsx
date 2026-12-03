import { AuthCard } from "@/components/AuthCard";

import { GoToLoginLink } from "./GoToLoginLink";
import { FormMessage } from "../form/FormMessage";

export function EmailLinkFailedCard({ message }: { message: string }) {
  return (
    <AuthCard title="Bestätigung fehlgeschlagen">
      <FormMessage spacing="mt-8 justify-center text-center">{message}</FormMessage>
      <GoToLoginLink />
    </AuthCard>
  );
}
