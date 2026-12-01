export function canGoBackInApp(): boolean {
  const navigation: unknown = Reflect.get(globalThis, "navigation");
  return (
    typeof navigation === "object" &&
    navigation !== null &&
    "canGoBack" in navigation &&
    navigation.canGoBack === true
  );
}
