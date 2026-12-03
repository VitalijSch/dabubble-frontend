import { EmailChangeConfirmationCard } from "./EmailChangeConfirmationCard";
import { ConfirmingCard } from "./EmailChangeConfirmationOutcomes";
import { EmailLinkPage } from "../card/EmailLinkPage";
import type { EmailLink } from "../session/emailLink";
import type { PageQuery } from "../session/pageQuery";

type EmailChangeConfirmationProps = { query: Promise<PageQuery>; isLoggedIn: Promise<boolean> };

export function EmailChangeConfirmation({ query, isLoggedIn }: EmailChangeConfirmationProps) {
  return (
    <EmailLinkPage
      query={query}
      waitingCard={<ConfirmingCard />}
      cardOfLink={(link) => (
        <EmailChangeConfirmationOfVisitor link={link} isLoggedIn={isLoggedIn} />
      )}
    />
  );
}

async function EmailChangeConfirmationOfVisitor({
  link,
  isLoggedIn,
}: {
  link: EmailLink;
  isLoggedIn: Promise<boolean>;
}) {
  return <EmailChangeConfirmationCard link={link} isLoggedIn={await isLoggedIn} />;
}
