import { EmailVerificationCard } from "./EmailVerificationCard";
import { VerifyingCard } from "./EmailVerificationOutcomes";
import { EmailLinkPage } from "../card/EmailLinkPage";
import type { PageQuery } from "../session/pageQuery";

export function EmailVerification({ query }: { query: Promise<PageQuery> }) {
  return (
    <EmailLinkPage
      query={query}
      waitingCard={<VerifyingCard />}
      cardOfLink={(link) => <EmailVerificationCard link={link} />}
    />
  );
}
