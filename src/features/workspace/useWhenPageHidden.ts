import { useLayoutEffect } from "react";

export function useWhenPageHidden(onHidden: () => void) {
  useLayoutEffect(() => onHidden, [onHidden]);
}
