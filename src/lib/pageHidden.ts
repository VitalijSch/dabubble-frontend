import { useLayoutEffect, useReducer } from "react";

export function useWhenPageHidden(onHidden: () => void) {
  useLayoutEffect(() => onHidden, [onHidden]);
}

export function useFreshKeyWhenPageHidden(): number {
  const [key, startFresh] = useReducer(nextKey, 0);
  useWhenPageHidden(startFresh);
  return key;
}

function nextKey(key: number): number {
  return key + 1;
}
