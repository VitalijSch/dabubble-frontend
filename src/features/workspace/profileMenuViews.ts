export type ProfileMenuView = "closed" | "dropdown" | "profile";

export type ProfileMenuEvent = "arrowClicked" | "profileChosen" | "dismissed";

const NEXT_VIEW: Record<ProfileMenuView, Record<ProfileMenuEvent, ProfileMenuView>> = {
  closed: { arrowClicked: "dropdown", profileChosen: "closed", dismissed: "closed" },
  dropdown: { arrowClicked: "closed", profileChosen: "profile", dismissed: "closed" },
  profile: { arrowClicked: "closed", profileChosen: "profile", dismissed: "dropdown" },
};

export function nextView(view: ProfileMenuView, event: ProfileMenuEvent): ProfileMenuView {
  return NEXT_VIEW[view][event];
}
