import { describe, expect, it } from "vitest";

import { PLACEHOLDER_PICTURE } from "@/features/avatars";

import { invitationsIconLook } from "./invitationsIconLook";

const LENA = { id: 8, personName: "Lena Fischer", picture: PLACEHOLDER_PICTURE };
const invitedTimes = (count: number) => ({
  kind: "loaded" as const,
  invitations: Array.from({ length: count }, () => LENA),
});

describe("invitationsIconLook", () => {
  it("shows no badge when nobody invited you", () => {
    expect(invitationsIconLook(invitedTimes(0))).toEqual({ label: "Einladungen" });
  });

  it("shows how many people invited you", () => {
    expect(invitationsIconLook(invitedTimes(1))).toEqual({ label: "Einladungen (1)", badge: "1" });
  });

  it("shows up to 99 as an exact number", () => {
    expect(invitationsIconLook(invitedTimes(99)).badge).toBe("99");
  });

  it("shortens the badge above 99 but keeps the exact number in the label", () => {
    expect(invitationsIconLook(invitedTimes(100))).toEqual({
      label: "Einladungen (100)",
      badge: "99+",
    });
  });

  it("points out that the invitations could not be loaded", () => {
    expect(invitationsIconLook({ kind: "failed", message: "Bitte lade die Seite neu." })).toEqual({
      label: "Einladungen (nicht geladen)",
      badge: "!",
    });
  });

  it("shows no badge while the invitations are loading", () => {
    expect(invitationsIconLook({ kind: "loading" })).toEqual({ label: "Einladungen" });
  });
});
