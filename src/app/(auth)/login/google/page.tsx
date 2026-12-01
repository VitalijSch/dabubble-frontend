import type { Metadata } from "next";

import { GoogleLogin } from "@/features/auth";

export const metadata: Metadata = {
  title: "Anmeldung mit Google · DABubble",
  robots: { index: false, follow: false },
};

export default function GoogleLoginPage({ searchParams }: PageProps<"/login/google">) {
  return <GoogleLogin query={searchParams} />;
}
