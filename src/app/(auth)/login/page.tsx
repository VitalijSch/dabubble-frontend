import type { Metadata } from "next";

import { Card } from "@/components/Card";
import { LoginForm } from "@/features/auth";
import { IntroScreen } from "@/features/intro";

export const metadata: Metadata = { title: "Anmeldung · DABubble" };

export default function LoginPage() {
  return (
    <>
      <IntroScreen />
      <Card
        title="Anmeldung"
        description="Wir empfehlen dir, die E-Mail-Adresse zu nutzen, die du bei der Arbeit verwendest."
      >
        <LoginForm />
      </Card>
    </>
  );
}
