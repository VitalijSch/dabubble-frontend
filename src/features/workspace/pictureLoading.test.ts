import { describe, expect, it } from "vitest";

import { loadingAfterLoad } from "./pictureLoading";

const PICTURE_WIDTH = 96;
const NO_PIXELS = 0;

describe("loadingAfterLoad", () => {
  it("counts a picture with pixels as loaded", () => {
    expect(loadingAfterLoad("loading", PICTURE_WIDTH)).toBe("loaded");
  });

  it("counts a picture without pixels as broken", () => {
    expect(loadingAfterLoad("loading", NO_PIXELS)).toBe("broken");
  });

  it("keeps a broken picture broken when the placeholder in its place loads", () => {
    expect(loadingAfterLoad("broken", PICTURE_WIDTH)).toBe("broken");
  });

  it("keeps a loaded picture loaded when it loads again", () => {
    expect(loadingAfterLoad("loaded", PICTURE_WIDTH)).toBe("loaded");
  });
});
