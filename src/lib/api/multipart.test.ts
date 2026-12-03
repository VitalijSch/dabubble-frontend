import { describe, expect, it } from "vitest";

import { toMultipart } from "./multipart";

describe("toMultipart", () => {
  it("sends files as files and everything else as text", () => {
    const photo = new File([new Uint8Array(8)], "ich.png", { type: "image/png" });

    const form = toMultipart({ full_name: "Noah Braun", avatar: photo, accept: true });

    expect(form.get("full_name")).toBe("Noah Braun");
    expect(form.get("avatar")).toBeInstanceOf(File);
    expect(form.get("accept")).toBe("true");
  });

  it("leaves out fields that are not set", () => {
    const form = toMultipart({ full_name: undefined, default_avatar: "avatar_2" });

    expect([...form.keys()]).toEqual(["default_avatar"]);
  });
});
