export type ProfileMenuView = "closed" | "dropdown" | "profile" | "editProfile";

export type ProfileMenuEvent =
  "arrowClicked" | "profileChosen" | "editChosen" | "dismissed" | "pageHidden";

export type FocusTarget = "arrow" | "profileItem" | "closeButton" | "editButton" | "nameField";

export const FIRST_VIEW: ProfileMenuView = "closed";

const NEXT_VIEW: Record<ProfileMenuView, Record<ProfileMenuEvent, ProfileMenuView>> = {
  closed: {
    arrowClicked: "dropdown",
    profileChosen: "closed",
    editChosen: "closed",
    dismissed: "closed",
    pageHidden: "closed",
  },
  dropdown: {
    arrowClicked: "closed",
    profileChosen: "profile",
    editChosen: "dropdown",
    dismissed: "closed",
    pageHidden: "closed",
  },
  profile: {
    arrowClicked: "closed",
    profileChosen: "profile",
    editChosen: "editProfile",
    dismissed: "dropdown",
    pageHidden: "closed",
  },
  editProfile: {
    arrowClicked: "closed",
    profileChosen: "editProfile",
    editChosen: "editProfile",
    dismissed: "profile",
    pageHidden: "closed",
  },
};

const FOCUS_TARGET: Record<ProfileMenuView, FocusTarget> = {
  closed: "arrow",
  dropdown: "profileItem",
  profile: "closeButton",
  editProfile: "nameField",
};

export function nextView(view: ProfileMenuView, event: ProfileMenuEvent): ProfileMenuView {
  return NEXT_VIEW[view][event];
}

export function focusTargetAfter(from: ProfileMenuView, to: ProfileMenuView): FocusTarget {
  const isBackFromEditing = from === "editProfile" && to === "profile";
  return isBackFromEditing ? "editButton" : FOCUS_TARGET[to];
}
