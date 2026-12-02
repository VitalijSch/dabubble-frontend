import type { Metadata } from "next";

import { AuthCard, BackLink, ForgotPasswordForm, LOGIN_PATH } from "@/features/auth";

export const metadata: Metadata = { title: "Passwort zurücksetzen · DABubble" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Passwort zurücksetzen"
      layout="narrowForm"
      description="Bitte geben Sie Ihre E-Mail-Adresse ein."
      backLink={<BackLink href={LOGIN_PATH} />}
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
