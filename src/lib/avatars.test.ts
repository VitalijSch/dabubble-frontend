import { describe, expect, it } from "vitest";

import { AVATARS, builtInAvatarSrc, isAvatarId } from "./avatars";

describe("isAvatarId", () => {
  it("knows every avatar from the list", () => {
    for (const avatar of AVATARS) expect(isAvatarId(avatar.id)).toBe(true);
  });

  it("does not count the placeholder as a chosen avatar", () => {
    expect(isAvatarId("avatar_0")).toBe(false);
  });

  it("does not count an empty choice or an unknown id", () => {
    expect(isAvatarId("")).toBe(false);
    expect(isAvatarId("avatar_7")).toBe(false);
  });
});

describe("builtInAvatarSrc", () => {
  it("points to the avatar's picture", () => {
    expect(builtInAvatarSrc("avatar_3")).toBe("/avatars/avatar_3.png");
  });
});
