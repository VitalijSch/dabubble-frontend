import type { ReactNode } from "react";

import { AuthCard } from "@/components/AuthCard";
import { textLink } from "@/components/styles";
import { LOGIN_PATH } from "@/features/auth";

import { BackToPreviousPageLink } from "./BackToPreviousPageLink";

const CONTACT_EMAIL = "schwab.vitalij@gmail.com";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AuthCard
      title={title}
      layout="longText"
      backLink={<BackToPreviousPageLink fallbackHref={LOGIN_PATH} />}
    >
      <div
        tabIndex={0}
        className="focus-visible:outline-purple-1 mt-8 flex min-h-40 grow basis-0 flex-col gap-8 overflow-y-auto rounded-md pr-2 text-lg leading-[25px] wrap-anywhere focus-visible:outline-2"
      >
        {children}
      </div>
    </AuthCard>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-purple-1 text-xl leading-[1.2] font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="list-disc pl-6">{children}</ul>;
}

export function OwnerAddress() {
  return (
    <address className="not-italic">
      Vitalij Schwab
      <br />
      Kirschbaumallee 18
      <br />
      77933 Lahr
      <br />
      Deutschland
    </address>
  );
}

export function ContactEmailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className={textLink}>
      {CONTACT_EMAIL}
    </a>
  );
}

export function ExternalLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={textLink}>
      {href}
    </a>
  );
}
