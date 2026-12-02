import type { Metadata } from "next";

import { ResetPassword } from "@/features/auth";

export const metadata: Metadata = {
  title: "Passwort zurücksetzen · DABubble",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return <ResetPassword query={searchParams} />;
}
