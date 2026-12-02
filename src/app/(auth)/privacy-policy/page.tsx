import type { Metadata } from "next";

import { PrivacyPolicy } from "@/features/legal";

export const metadata: Metadata = { title: "Datenschutzerklärung – DABubble" };

export default function PrivacyPolicyPage() {
  return <PrivacyPolicy />;
}
