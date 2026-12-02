import { type RefObject, useCallback, useEffect, useReducer, useRef } from "react";

import { FIRST_VIEW, nextView, type ProfileMenuView } from "./profileMenuViews";
import { useWhenPageHidden } from "./useWhenPageHidden";

type FocusTargets = Record<ProfileMenuView, RefObject<HTMLButtonElement | null>>;

export function useProfileMenuView() {
  const [view, dispatch] = useReducer(nextView, FIRST_VIEW);
  const arrowRef = useRef<HTMLButtonElement>(null);
  const profileItemRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dismiss = useCallback(() => dispatch("dismissed"), []);
  const closeForHiddenPage = useCallback(() => dispatch("pageHidden"), []);
  useFocusOnViewChange(view, {
    closed: arrowRef,
    dropdown: profileItemRef,
    profile: closeButtonRef,
  });
  useDismissOnEscape(view !== "closed", dismiss);
  useWhenPageHidden(closeForHiddenPage);

  return {
    view,
    arrowRef,
    profileItemRef,
    closeButtonRef,
    clickArrow: () => dispatch("arrowClicked"),
    chooseProfile: () => dispatch("profileChosen"),
    dismiss,
  };
}

function useFocusOnViewChange(view: ProfileMenuView, focusTargets: FocusTargets) {
  const focusedView = useRef(view);
  const forgetFocusedView = useCallback(() => {
    focusedView.current = FIRST_VIEW;
  }, []);
  useWhenPageHidden(forgetFocusedView);

  useEffect(() => {
    if (focusedView.current === view) return;
    focusedView.current = view;
    focusTargets[view].current?.focus();
  }, [view, focusTargets]);
}

function useDismissOnEscape(isAnythingOpen: boolean, dismiss: () => void) {
  useEffect(() => {
    if (!isAnythingOpen) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", dismissOnEscape);
    return () => document.removeEventListener("keydown", dismissOnEscape);
  }, [isAnythingOpen, dismiss]);
}
