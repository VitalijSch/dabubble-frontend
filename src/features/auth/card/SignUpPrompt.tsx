"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SIGN_UP_PATH, showsSignUpPrompt } from "../session/routing";

export function SignUpPrompt({ linkClassName }: { linkClassName: string }) {
  if (!showsSignUpPrompt(usePathname())) return null;

  return (
    <div className="flex flex-col items-center gap-2.5 sm:items-end">
      <p className="text-lg leading-[25px]">Neu bei DABubble?</p>
      <Link href={SIGN_UP_PATH} className={linkClassName}>
        Konto erstellen
      </Link>
    </div>
  );
}
