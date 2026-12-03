import { useState } from "react";

export function useValueStartingFreshWhenShown<Value>(isShown: boolean, freshValue: Value) {
  const [value, setValue] = useState(freshValue);
  const [wasShown, setWasShown] = useState(isShown);
  const isOpening = isShown && !wasShown;

  if (isShown !== wasShown) setWasShown(isShown);
  if (isOpening) setValue(freshValue);

  return [value, setValue] as const;
}
