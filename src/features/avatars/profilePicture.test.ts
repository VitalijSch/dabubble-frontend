import { describe, expect, it } from "vitest";

import { builtInPictureOf } from "./profilePicture";

describe("builtInPictureOf", () => {
  it("shows the picture file of the chosen avatar", () => {
    expect(builtInPictureOf("avatar_4")).toEqual({
      kind: "built-in",
      src: "/avatars/avatar_4.png",
    });
  });
});
