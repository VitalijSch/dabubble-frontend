import { redirect } from "next/navigation";
import { Suspense } from "react";

import { readGoogleLoginRedirect } from "./googleLoginRedirect";
import { GoogleLoginFailedCard, LoggingInWithGoogleCard } from "./GoogleLoginOutcomes";
import { OpenAppAfterGoogleLogin } from "./OpenAppAfterGoogleLogin";
import type { PageQuery } from "../session/pageQuery";
import { LOGIN_PATH } from "../session/routing";

export function GoogleLogin({ query }: { query: Promise<PageQuery> }) {
  return (
    <Suspense fallback={<LoggingInWithGoogleCard />}>
      <GoogleLoginOfRedirect query={query} />
    </Suspense>
  );
}

async function GoogleLoginOfRedirect({ query }: { query: Promise<PageQuery> }) {
  const googleRedirect = readGoogleLoginRedirect(await query);
  switch (googleRedirect.kind) {
    case "loggedIn":
      return <OpenAppAfterGoogleLogin />;
    case "failed":
      return <GoogleLoginFailedCard message={googleRedirect.message} />;
    case "notFromGoogle":
      redirect(LOGIN_PATH);
  }
}
