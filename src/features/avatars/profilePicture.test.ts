import { describe, expect, it } from "vitest";

import { builtInPictureOf, chosenAvatarIdOf } from "./profilePicture";

describe("builtInPictureOf", () => {
  it("shows the picture file of the chosen avatar", () => {
    expect(builtInPictureOf("avatar_4")).toEqual({
      kind: "built-in",
      id: "avatar_4",
      src: "/avatars/avatar_4.png",
    });
  });
});

describe("chosenAvatarIdOf", () => {
  it("knows which avatar of the pack a built-in picture is", () => {
    expect(chosenAvatarIdOf(builtInPictureOf("avatar_3"))).toBe("avatar_3");
  });

  it("has no avatar of the pack chosen for an uploaded picture", () => {
    expect(chosenAvatarIdOf({ kind: "uploaded", url: "blob:ich" })).toBeUndefined();
  });
});
