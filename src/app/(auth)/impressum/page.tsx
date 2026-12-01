import type { Metadata } from "next";

import { Imprint } from "@/features/auth";

export const metadata: Metadata = { title: "Impressum – DABubble" };

export default function ImprintPage() {
  return <Imprint />;
}
