import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EmailVerificationCard } from "./EmailVerificationCard";
import { VerifyingCard } from "./EmailVerificationOutcomes";
import { LOGIN_PATH } from "./routing";
import type { PageQuery } from "./pageQuery";
import { keyOfLink, readVerificationLink } from "./verificationLink";

export function EmailVerification({ query }: { query: Promise<PageQuery> }) {
  return (
    <Suspense fallback={<VerifyingCard />}>
      <EmailVerificationOfLink query={query} />
    </Suspense>
  );
}

async function EmailVerificationOfLink({ query }: { query: Promise<PageQuery> }) {
  const reading = readVerificationLink(await query);
  if (!reading.isLink) redirect(LOGIN_PATH);
  return <EmailVerificationCard key={keyOfLink(reading.link)} link={reading.link} />;
}
