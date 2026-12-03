import { describe, expect, it } from "vitest";

import { focusTargetAfter, nextView } from "./profileMenuViews";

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

  it("shows the edit card instead of the profile when Bearbeiten is chosen", () => {
    expect(nextView("profile", "editChosen")).toBe("editProfile");
  });

  it("goes back to the profile when the edit card is dismissed", () => {
    expect(nextView("editProfile", "dismissed")).toBe("profile");
  });

  it("closes everything when the arrow is clicked while the edit card is shown", () => {
    expect(nextView("editProfile", "arrowClicked")).toBe("closed");
  });

  it("keeps the edit card when Profil or Bearbeiten is chosen again", () => {
    expect(nextView("editProfile", "profileChosen")).toBe("editProfile");
    expect(nextView("editProfile", "editChosen")).toBe("editProfile");
  });

  it.each(["closed", "dropdown"] as const)(
    "ignores Bearbeiten while the %s view has no profile to edit",
    (view) => {
      expect(nextView(view, "editChosen")).toBe(view);
    },
  );

  it("goes back to the profile once the edit card has saved", () => {
    expect(nextView("editProfile", "saved")).toBe("profile");
  });

  it.each(["closed", "dropdown", "profile"] as const)(
    "keeps the %s view when a save finishes after the edit card was left",
    (view) => {
      expect(nextView(view, "saved")).toBe(view);
    },
  );

  it.each(["closed", "dropdown", "profile", "editProfile"] as const)(
    "closes the %s view when the page is hidden, so it starts closed when shown again",
    (view) => {
      expect(nextView(view, "pageHidden")).toBe("closed");
    },
  );
});

describe("focusTargetAfter", () => {
  it("focuses the arrow when everything closes", () => {
    expect(focusTargetAfter("dropdown", "closed")).toBe("arrow");
  });

  it("focuses Profil when the dropdown opens", () => {
    expect(focusTargetAfter("closed", "dropdown")).toBe("profileItem");
  });

  it("focuses the close button when the profile opens from the dropdown", () => {
    expect(focusTargetAfter("dropdown", "profile")).toBe("closeButton");
  });

  it("focuses the name field when the edit card opens", () => {
    expect(focusTargetAfter("profile", "editProfile")).toBe("nameField");
  });

  it("gives the focus back to Bearbeiten when the edit card closes", () => {
    expect(focusTargetAfter("editProfile", "profile")).toBe("editButton");
  });
});
