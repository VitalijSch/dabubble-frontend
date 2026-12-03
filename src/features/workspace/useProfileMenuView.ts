import { type RefObject, useCallback, useEffect, useReducer, useRef } from "react";

import { useWhenPageHidden } from "@/lib/pageHidden";

import {
  FIRST_VIEW,
  type FocusTarget,
  focusTargetAfter,
  nextView,
  type ProfileMenuView,
} from "./profileMenuViews";

type FocusTargets = Record<FocusTarget, RefObject<HTMLElement | null>>;

export function useProfileMenuView() {
  const [view, dispatch] = useReducer(nextView, FIRST_VIEW);
  const arrowRef = useRef<HTMLButtonElement>(null);
  const profileItemRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const nameFieldRef = useRef<HTMLInputElement>(null);
  const dismiss = useCallback(() => dispatch("dismissed"), []);
  const closeForHiddenPage = useCallback(() => dispatch("pageHidden"), []);
  useFocusOnViewChange(view, {
    arrow: arrowRef,
    profileItem: profileItemRef,
    closeButton: closeButtonRef,
    editButton: editButtonRef,
    nameField: nameFieldRef,
  });
  useDismissOnEscape(view !== "closed", dismiss);
  useWhenPageHidden(closeForHiddenPage);

  return {
    view,
    arrowRef,
    profileItemRef,
    closeButtonRef,
    editButtonRef,
    nameFieldRef,
    clickArrow: () => dispatch("arrowClicked"),
    chooseProfile: () => dispatch("profileChosen"),
    chooseEdit: () => dispatch("editChosen"),
    finishEditing: () => dispatch("saved"),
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
    const target = focusTargetAfter(focusedView.current, view);
    focusedView.current = view;
    focusTargets[target].current?.focus();
  }, [view, focusTargets]);
}

function useDismissOnEscape(isAnythingOpen: boolean, dismiss: () => void) {
  useEffect(() => {
    if (!isAnythingOpen) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      const isEscapeNobodyHandled = event.key === "Escape" && !event.defaultPrevented;
      if (isEscapeNobodyHandled) dismiss();
    };
    document.addEventListener("keydown", dismissOnEscape);
    return () => document.removeEventListener("keydown", dismissOnEscape);
  }, [isAnythingOpen, dismiss]);
}
