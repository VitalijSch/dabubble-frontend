import { describe, expect, it } from "vitest";

import { nextView } from "./profileMenuViews";

describe("nextView", () => {
  it("opens the dropdown when the arrow is clicked", () => {
    expect(nextView("closed", "arrowClicked")).toBe("dropdown");
  });

  it("closes the open dropdown when the arrow is clicked again", () => {
    expect(nextView("dropdown", "arrowClicked")).toBe("closed");
  });

  it("closes the dropdown when it is dismissed", () => {
    expect(nextView("dropdown", "dismissed")).toBe("closed");
  });

  it("shows the profile instead of the dropdown when Profil is chosen", () => {
    expect(nextView("dropdown", "profileChosen")).toBe("profile");
  });

  it("goes back to the dropdown when the profile is dismissed", () => {
    expect(nextView("profile", "dismissed")).toBe("dropdown");
  });

  it("closes everything when the arrow is clicked while the profile is shown", () => {
    expect(nextView("profile", "arrowClicked")).toBe("closed");
  });

  it("keeps the profile when Profil is chosen again", () => {
    expect(nextView("profile", "profileChosen")).toBe("profile");
  });

  it("stays closed when nothing is open to dismiss or choose from", () => {
    expect(nextView("closed", "dismissed")).toBe("closed");
    expect(nextView("closed", "profileChosen")).toBe("closed");
  });

  it.each(["closed", "dropdown", "profile"] as const)(
    "closes the %s view when the page is hidden, so it starts closed when shown again",
    (view) => {
      expect(nextView(view, "pageHidden")).toBe("closed");
    },
  );
});
