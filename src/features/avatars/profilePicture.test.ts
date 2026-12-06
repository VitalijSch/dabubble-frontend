import { describe, expect, it } from "vitest";

import { PLACEHOLDER_AVATAR_SRC } from "@/lib/avatars";

import { builtInPictureOf, chosenAvatarIdOf, profilePictureOf } from "./profilePicture";

describe("profilePictureOf", () => {
  it("shows the uploaded picture when the backend has one", () => {
    const picture = profilePictureOf({
      avatar: "http://api.test/media/ich.png",
      default_avatar: "",
    });

    expect(picture).toEqual({ kind: "uploaded", url: "http://api.test/media/ich.png" });
  });

  it("prefers the uploaded picture over a chosen avatar", () => {
    const picture = profilePictureOf({
      avatar: "http://api.test/media/ich.png",
      default_avatar: "avatar_3",
    });

    expect(picture.kind).toBe("uploaded");
  });

  it("shows the chosen avatar of the pack when nothing was uploaded", () => {
    expect(profilePictureOf({ avatar: null, default_avatar: "avatar_3" })).toEqual(
      builtInPictureOf("avatar_3"),
    );
  });

  it("shows the placeholder when nothing was uploaded or chosen", () => {
    expect(profilePictureOf({ avatar: null, default_avatar: "" })).toEqual({
      kind: "placeholder",
      src: PLACEHOLDER_AVATAR_SRC,
    });
  });

  it("shows the placeholder for an avatar the pack doesn't know", () => {
    expect(profilePictureOf({ avatar: null, default_avatar: "avatar_0" }).kind).toBe("placeholder");
  });
});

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
