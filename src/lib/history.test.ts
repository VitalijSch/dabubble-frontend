import { afterEach, describe, expect, it, vi } from "vitest";

import { canGoBackInApp } from "./history";

describe("canGoBackInApp", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is true when the browser has an earlier page of this site in the tab", () => {
    vi.stubGlobal("navigation", { canGoBack: true });

    expect(canGoBackInApp()).toBe(true);
  });

  it("is false when the tab has no earlier page of this site", () => {
    vi.stubGlobal("navigation", { canGoBack: false });

    expect(canGoBackInApp()).toBe(false);
  });

  it("is false when the browser does not know the Navigation API", () => {
    vi.stubGlobal("navigation", undefined);

    expect(canGoBackInApp()).toBe(false);
  });

  it("is false when the Navigation API answers in an unexpected shape", () => {
    vi.stubGlobal("navigation", { canGoBack: "yes" });

    expect(canGoBackInApp()).toBe(false);
  });
});
