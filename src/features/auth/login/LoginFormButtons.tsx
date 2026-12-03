import Link from "next/link";
import type { MouseEvent } from "react";

import { GoogleIcon } from "@/components/icons";
import { primaryButton, secondaryButton, textLink } from "@/components/styles";
import { backendUrl } from "@/lib/api";

import { FORGOT_PASSWORD_PATH } from "../session/routing";

export function ForgotPasswordLink() {
  return (
    <div className="mt-[15px] flex justify-center">
      <Link href={FORGOT_PASSWORD_PATH} className={`${textLink} px-[15px] py-[5px]`}>
        Passwort vergessen?
      </Link>
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="mt-[33px] flex h-[30px] items-center">
      <span className="bg-line h-px flex-1" />
      <span className="px-[15px] text-lg leading-[25px]">ODER</span>
      <span className="bg-line h-px flex-1" />
    </div>
  );
}

const GOOGLE_LOGIN_URL = backendUrl("/api/v1/auth/google/");

export function GoogleLoginLink() {
  return (
    <a
      href={GOOGLE_LOGIN_URL}
      className="bg-surface text-purple-1 hover:border-purple-1 focus-visible:outline-purple-1 mt-[43px] flex h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-transparent px-4 text-lg leading-[1.2] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5 sm:px-8"
    >
      <GoogleIcon className="size-[38px] shrink-0" />
      Anmelden mit Google
    </a>
  );
}

export function LoginButtons({
  isLoggingIn,
  onGuestLogin,
}: {
  isLoggingIn: boolean;
  onGuestLogin: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="mt-[43px] flex flex-wrap justify-center gap-x-[30px] gap-y-[15px]">
      <button type="submit" disabled={isLoggingIn} className={primaryButton}>
        Anmelden
      </button>
      <button
        type="button"
        disabled={isLoggingIn}
        onClick={onGuestLogin}
        className={secondaryButton}
      >
        Gäste-Login
      </button>
    </div>
  );
}
