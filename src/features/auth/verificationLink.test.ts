import { describe, expect, it } from "vitest";

import { readVerificationLink } from "./verificationLink";

const UID = "MQ";
const TOKEN = "cz8k1x-0f3b5c7d9e1a2b4c6d8e0f1a2b3c4d5e";
const LONGEST_UID = "u".repeat(64);
const LONGEST_TOKEN = "t".repeat(128);

describe("readVerificationLink", () => {
  it("reads the uid and the token of the link from the email", () => {
    expect(readVerificationLink({ uid: UID, token: TOKEN })).toEqual({
      isLink: true,
      link: { uid: UID, token: TOKEN },
    });
  });

  it("accepts the longest uid and token the backend allows", () => {
    expect(readVerificationLink({ uid: LONGEST_UID, token: LONGEST_TOKEN }).isLink).toBe(true);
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
    expect(readVerificationLink(query)).toEqual({ isLink: false });
  });
});
