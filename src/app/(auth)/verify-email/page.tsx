import type { Metadata } from "next";

import { EmailVerification } from "@/features/auth";

export const metadata: Metadata = {
  title: "E-Mail-Adresse bestätigen · DABubble",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return <EmailVerification query={searchParams} />;
}
