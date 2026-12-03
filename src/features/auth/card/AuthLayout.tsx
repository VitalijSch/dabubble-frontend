import Link from "next/link";
import type { ReactNode } from "react";

import { textLink } from "@/components/styles";
import { LogoLockup } from "@/features/brand";

import { IMPRINT_PATH, PRIVACY_POLICY_PATH } from "../session/routing";
import { SignUpPrompt } from "./SignUpPrompt";

const PADDED_TEXT_LINK = `${textLink} px-[15px] py-2.5`;

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-surface grid min-h-dvh grid-rows-[1fr_auto_1fr] text-black">
      <header className="flex flex-col items-center gap-6 self-start px-6 pt-6 sm:flex-row sm:items-start sm:justify-between md:px-[75px] md:pt-[75px]">
        <LogoLockup data-intro-target="" />
        <SignUpPrompt linkClassName={`${PADDED_TEXT_LINK} sm:-mr-2.5`} />
      </header>

      <main className="flex justify-center px-4 py-6 md:py-0">{children}</main>

      <footer className="self-end pb-6 md:pb-12">
        <nav aria-label="Rechtliches" className="flex justify-center gap-4">
          <Link href={IMPRINT_PATH} className={PADDED_TEXT_LINK}>
            Impressum
          </Link>
          <Link href={PRIVACY_POLICY_PATH} className={PADDED_TEXT_LINK}>
            Datenschutz
          </Link>
        </nav>
      </footer>
    </div>
  );
}
