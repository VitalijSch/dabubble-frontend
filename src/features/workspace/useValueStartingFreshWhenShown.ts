import { useState } from "react";

export function useValueStartingFreshWhenShown(isShown: boolean, savedValue: string) {
  const [value, setValue] = useState(savedValue);
  const [wasShown, setWasShown] = useState(isShown);
  const isOpening = isShown && !wasShown;

  if (isShown !== wasShown) setWasShown(isShown);
  if (isOpening) setValue(savedValue);

  return [value, setValue] as const;
}
