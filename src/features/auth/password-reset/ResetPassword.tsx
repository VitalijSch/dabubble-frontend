import { Suspense } from "react";

import { keyOfLink, readEmailLink } from "../session/emailLink";
import type { PageQuery } from "../session/pageQuery";
import { ResetLinkCheckCard } from "./ResetLinkCheckCard";
import { CheckingLinkCard, UnusableLinkCard } from "./ResetPasswordOutcomes";

export function ResetPassword({ query }: { query: Promise<PageQuery> }) {
  return (
    <Suspense fallback={<CheckingLinkCard />}>
      <ResetPasswordOfLink query={query} />
    </Suspense>
  );
}

async function ResetPasswordOfLink({ query }: { query: Promise<PageQuery> }) {
  const reading = readEmailLink(await query);
  if (!reading.isLink) return <UnusableLinkCard />;
  return <ResetLinkCheckCard key={keyOfLink(reading.link)} link={reading.link} />;
}
