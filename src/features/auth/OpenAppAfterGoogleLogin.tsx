"use client";

import { GoogleLoginFailedCard, LoggingInWithGoogleCard } from "./GoogleLoginOutcomes";
import { useOpenAppAfterGoogleLogin } from "./useOpenAppAfterGoogleLogin";

export function OpenAppAfterGoogleLogin() {
  const opening = useOpenAppAfterGoogleLogin();
  switch (opening.kind) {
    case "opening":
      return <LoggingInWithGoogleCard />;
    case "failed":
      return <GoogleLoginFailedCard message={opening.message} />;
  }
}
