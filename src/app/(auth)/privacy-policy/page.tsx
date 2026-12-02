import type { Metadata } from "next";

import { PrivacyPolicy } from "@/features/auth";

export const metadata: Metadata = { title: "Datenschutzerklärung – DABubble" };

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
