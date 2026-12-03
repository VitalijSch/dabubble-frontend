"use client";

import { useCallback, useState } from "react";

import { AuthCard } from "@/components/AuthCard";
import { BackLink } from "@/components/BackLink";
import { useFreshKeyWhenPageHidden, useWhenPageHidden } from "@/lib/pageHidden";

import { EMAIL_SENT_NOTICE_VISIBLE_MS, EmailSentOverlay } from "./EmailSentOverlay";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LOGIN_PATH } from "../session/routing";
import { useGoToLoginAfterNotice } from "../card/useGoToLoginAfterNotice";

export function ForgotPassword() {
  const freshFormKey = useFreshKeyWhenPageHidden();
  const { isEmailSent, showEmailSent } = useEmailSentUntilLeaving();
  useGoToLoginAfterNotice({
    isShowingTheNotice: isEmailSent,
    visibleMs: EMAIL_SENT_NOTICE_VISIBLE_MS,
  });

  return (
    <>
      <div inert={isEmailSent} className="contents">
        <AuthCard
          title="Passwort zurücksetzen"
          layout="narrowForm"
          description="Bitte geben Sie Ihre E-Mail-Adresse ein."
          backLink={<BackLink href={LOGIN_PATH} />}
        >
          <ForgotPasswordForm key={freshFormKey} onEmailSent={showEmailSent} />
        </AuthCard>
      </div>
      {isEmailSent && <EmailSentOverlay />}
    </>
  );
}

function useEmailSentUntilLeaving() {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const forgetEmailSent = useCallback(() => setIsEmailSent(false), []);
  useWhenPageHidden(forgetEmailSent);

  return { isEmailSent, showEmailSent: () => setIsEmailSent(true) };
}
