import type { Metadata } from "next";
import { cookies } from "next/headers";

import { EmailChangeConfirmation, SESSION_COOKIE } from "@/features/auth";

export const metadata: Metadata = {
  title: "Neue E-Mail-Adresse bestätigen · DABubble",
  robots: { index: false, follow: false },
};

export default function ConfirmEmailChangePage({
  searchParams,
}: PageProps<"/confirm-email-change">) {
  return <EmailChangeConfirmation query={searchParams} isLoggedIn={isVisitorLoggedIn()} />;
}

async function isVisitorLoggedIn(): Promise<boolean> {
  const cookieJar = await cookies();
  return cookieJar.has(SESSION_COOKIE);
}
