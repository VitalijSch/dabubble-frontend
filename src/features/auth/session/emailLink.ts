import { z } from "zod";

import type { Schema } from "@/lib/api";

import type { PageQuery } from "./pageQuery";

const LONGEST_UID = 64;
const LONGEST_TOKEN = 128;

export type EmailLink = Schema<"VerifyEmailRequest">;

export type EmailLinkReading = { isLink: true; link: EmailLink } | { isLink: false };

const emailLinkSchema = z.object({
  uid: z.string().min(1).max(LONGEST_UID),
  token: z.string().min(1).max(LONGEST_TOKEN),
}) satisfies z.ZodType<EmailLink>;

export function readEmailLink(query: PageQuery): EmailLinkReading {
  const reading = emailLinkSchema.safeParse(query);
  if (!reading.success) return { isLink: false };
  return { isLink: true, link: reading.data };
}

export function keyOfLink({ uid, token }: EmailLink): string {
  return `${uid}/${token}`;
}

export type EmailLinkResult = { ok: true } | { ok: false; message: string };

export type SendLink = (link: EmailLink) => Promise<EmailLinkResult>;

export function sendOncePerLink(send: SendLink): SendLink {
  const resultOfLink = new Map<string, Promise<EmailLinkResult>>();
  return function startOrJoinSending(link) {
    const key = keyOfLink(link);
    const result = resultOfLink.get(key) ?? send(link);
    resultOfLink.set(key, result);
    return result;
  };
}
