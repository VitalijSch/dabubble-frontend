export type ProfileMenuView = "closed" | "dropdown" | "profile";

export type ProfileMenuEvent = "arrowClicked" | "profileChosen" | "dismissed" | "pageHidden";

export const FIRST_VIEW: ProfileMenuView = "closed";

const NEXT_VIEW: Record<ProfileMenuView, Record<ProfileMenuEvent, ProfileMenuView>> = {
  closed: {
    arrowClicked: "dropdown",
    profileChosen: "closed",
    dismissed: "closed",
    pageHidden: "closed",
  },
  dropdown: {
    arrowClicked: "closed",
    profileChosen: "profile",
    dismissed: "closed",
    pageHidden: "closed",
  },
  profile: {
    arrowClicked: "closed",
    profileChosen: "profile",
    dismissed: "dropdown",
    pageHidden: "closed",
  },
};

export function nextView(view: ProfileMenuView, event: ProfileMenuEvent): ProfileMenuView {
  return NEXT_VIEW[view][event];
}
