import { z } from "zod";

import type { Schema } from "@/lib/api";

const LONGEST_UID = 64;
const LONGEST_TOKEN = 128;

export type VerificationLink = Schema<"VerifyEmailRequest">;

export type PageQuery = Record<string, string | string[] | undefined>;

export type VerificationLinkReading = { isLink: true; link: VerificationLink } | { isLink: false };

const verificationLinkSchema = z.object({
  uid: z.string().min(1).max(LONGEST_UID),
  token: z.string().min(1).max(LONGEST_TOKEN),
}) satisfies z.ZodType<VerificationLink>;

export function readVerificationLink(query: PageQuery): VerificationLinkReading {
  const reading = verificationLinkSchema.safeParse(query);
  if (!reading.success) return { isLink: false };
  return { isLink: true, link: reading.data };
}

export function keyOfLink({ uid, token }: VerificationLink): string {
  return `${uid}/${token}`;
}
