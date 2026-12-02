import { afterEach, describe, expect, it, vi } from "vitest";

import {
  hideIntroUnlessTabStartsOn,
  INTRO_PLAYED_ATTRIBUTE,
  INTRO_PLAYED_KEY,
  rememberIntroStartedIfStorageAllows,
} from "./played";

const INTRO_PAGE = "/login";
const OTHER_PAGE = "/reset-password";

type Tab = { firstPage: string; storage: Record<string, string> | "blocked" };

function openTab({ firstPage, storage }: Tab) {
  const attributes = new Set<string>();
  const sessionStorage = {
    getItem(key: string) {
      if (storage === "blocked") throw new Error("SecurityError");
      return storage[key] ?? null;
    },
    setItem(key: string, remembered: string) {
      if (storage === "blocked") throw new Error("SecurityError");
      storage[key] = remembered;
    },
  };
  const document = { documentElement: { setAttribute: (name: string) => attributes.add(name) } };
  const location = { pathname: firstPage };
  new Function("sessionStorage", "document", "location", hideIntroUnlessTabStartsOn(INTRO_PAGE))(
    sessionStorage,
    document,
    location,
  );
  return attributes;
}

describe("hideIntroUnlessTabStartsOn", () => {
  it("leaves <html> alone when the tab starts on the intro's page", () => {
    expect(openTab({ firstPage: INTRO_PAGE, storage: {} })).toEqual(new Set());
  });

  it("marks <html> when the intro already played in this tab", () => {
    const storage = { [INTRO_PLAYED_KEY]: "1" };

    expect(openTab({ firstPage: INTRO_PAGE, storage })).toEqual(new Set([INTRO_PLAYED_ATTRIBUTE]));
  });

  it("marks <html> when the tab starts on another page", () => {
    expect(openTab({ firstPage: OTHER_PAGE, storage: {} })).toEqual(
      new Set([INTRO_PLAYED_ATTRIBUTE]),
    );
  });

  it("skips the intro for the rest of a tab that started on another page", () => {
    const storage = {};
    openTab({ firstPage: OTHER_PAGE, storage });

    expect(openTab({ firstPage: INTRO_PAGE, storage })).toEqual(new Set([INTRO_PLAYED_ATTRIBUTE]));
  });

  it("does not throw when storage is blocked on the intro's page", () => {
    expect(openTab({ firstPage: INTRO_PAGE, storage: "blocked" })).toEqual(new Set());
  });

  it("still marks <html> when the tab starts on another page and storage is blocked", () => {
    expect(openTab({ firstPage: OTHER_PAGE, storage: "blocked" })).toEqual(
      new Set([INTRO_PLAYED_ATTRIBUTE]),
    );
  });
});

describe("rememberIntroStartedIfStorageAllows", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lets the intro simply play again next time when the browser blocks storage", () => {
    vi.stubGlobal("sessionStorage", {
      setItem() {
        throw new Error("SecurityError");
      },
    });

    expect(() => rememberIntroStartedIfStorageAllows()).not.toThrow();
  });
});
