import { type MouseEvent, useRef } from "react";

type DialogMouseEvent = MouseEvent<HTMLDialogElement>;

export function useCloseOnClickBeside(onClose: () => void) {
  const isPressStartedBeside = useRef(false);

  function rememberWherePressStarted(event: DialogMouseEvent) {
    isPressStartedBeside.current = isOnBackdrop(event);
  }

  function closeWhenClickedBeside(event: DialogMouseEvent) {
    if (isPressStartedBeside.current && isOnBackdrop(event)) onClose();
  }

  return { onMouseDown: rememberWherePressStarted, onClick: closeWhenClickedBeside };
}

function isOnBackdrop(event: DialogMouseEvent) {
  return event.target === event.currentTarget;
}
