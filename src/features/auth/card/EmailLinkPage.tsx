import { redirect } from "next/navigation";
import { Fragment, type ReactNode, Suspense } from "react";

import { type EmailLink, keyOfLink, readEmailLink } from "../session/emailLink";
import type { PageQuery } from "../session/pageQuery";
import { LOGIN_PATH } from "../session/routing";

type EmailLinkPageProps = {
  query: Promise<PageQuery>;
  waitingCard: ReactNode;
  cardOfLink: (link: EmailLink) => ReactNode;
};

export function EmailLinkPage({ query, waitingCard, cardOfLink }: EmailLinkPageProps) {
  return (
    <Suspense fallback={waitingCard}>
      <CardOfEmailLink query={query} cardOfLink={cardOfLink} />
    </Suspense>
  );
}

async function CardOfEmailLink({ query, cardOfLink }: Omit<EmailLinkPageProps, "waitingCard">) {
  const reading = readEmailLink(await query);
  if (!reading.isLink) redirect(LOGIN_PATH);
  return <Fragment key={keyOfLink(reading.link)}>{cardOfLink(reading.link)}</Fragment>;
}
