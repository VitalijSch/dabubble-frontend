import { useCallback, useEffect, useRef, useState } from "react";

export function useProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toggle = () => setIsOpen((wasOpen) => !wasOpen);
  const close = () => setIsOpen(false);
  const closeAndFocusButton = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus();
  }, []);
  useCloseOnEscape(isOpen, closeAndFocusButton);

  return { isOpen, buttonRef, toggle, close };
}

function useCloseOnEscape(isOpen: boolean, close: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, close]);
}
