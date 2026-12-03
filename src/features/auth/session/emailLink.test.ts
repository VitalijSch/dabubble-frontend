import { describe, expect, expectTypeOf, it } from "vitest";

import type { Schema } from "@/lib/api";

import { type EmailLink, readEmailLink, sendOncePerLink } from "./emailLink";

const UID = "MQ";
const TOKEN = "cz8k1x-0f3b5c7d9e1a2b4c6d8e0f1a2b3c4d5e";
const LONGEST_UID = "u".repeat(64);
const LONGEST_TOKEN = "t".repeat(128);

describe("readEmailLink", () => {
  it("reads the uid and the token of the link from the email", () => {
    expect(readEmailLink({ uid: UID, token: TOKEN })).toEqual({
      isLink: true,
      link: { uid: UID, token: TOKEN },
    });
  });

  it("accepts the longest uid and token the backend allows", () => {
    expect(readEmailLink({ uid: LONGEST_UID, token: LONGEST_TOKEN }).isLink).toBe(true);
  });

  it.each([
    ["nothing", {}],
    ["only a uid", { uid: UID }],
    ["only a token", { token: TOKEN }],
    ["an empty uid", { uid: "", token: TOKEN }],
    ["an empty token", { uid: UID, token: "" }],
    ["a uid given twice", { uid: [UID, UID], token: TOKEN }],
    ["a uid one character too long", { uid: `${LONGEST_UID}u`, token: TOKEN }],
    ["a token one character too long", { uid: UID, token: `${LONGEST_TOKEN}t` }],
  ])("is not a link with %s", (_, query) => {
    expect(readEmailLink(query)).toEqual({ isLink: false });
  });
});

describe("EmailLink", () => {
  it("fits the email verification, password reset and email change links the backend expects", () => {
    expectTypeOf<EmailLink>().toEqualTypeOf<Schema<"VerifyEmailRequest">>();
    expectTypeOf<EmailLink>().toEqualTypeOf<Schema<"PasswordResetLinkRequest">>();
    expectTypeOf<EmailLink>().toEqualTypeOf<Schema<"EmailChangeConfirmRequest">>();
  });
});

describe("sendOncePerLink", () => {
  function sendingCounted() {
    const sentLinks: EmailLink[] = [];
    const sendOnce = sendOncePerLink(async (link) => {
      sentLinks.push(link);
      return { ok: true };
    });
    return { sendOnce, sentLinks };
  }

  it("sends the same link only once, however often it is asked", async () => {
    const { sendOnce, sentLinks } = sendingCounted();
    const link = { uid: UID, token: TOKEN };

    const answers = await Promise.all([sendOnce(link), sendOnce({ ...link })]);

    expect(answers).toEqual([{ ok: true }, { ok: true }]);
    expect(sentLinks).toEqual([link]);
  });

  it("sends another link again", async () => {
    const { sendOnce, sentLinks } = sendingCounted();

    await sendOnce({ uid: UID, token: TOKEN });
    await sendOnce({ uid: "Mg", token: TOKEN });

    expect(sentLinks).toHaveLength(2);
  });
});
