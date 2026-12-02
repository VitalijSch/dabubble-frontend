"use client";

import { useState } from "react";

import { AuthCard } from "./AuthCard";
import { BackLink } from "./BackLink";
import { EMAIL_SENT_NOTICE_VISIBLE_MS, EmailSentOverlay } from "./EmailSentOverlay";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LOGIN_PATH } from "./routing";
import { useGoToLoginAfterNotice } from "./useGoToLoginAfterNotice";

export function ForgotPassword() {
  const [isEmailSent, setIsEmailSent] = useState(false);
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
          <ForgotPasswordForm onEmailSent={() => setIsEmailSent(true)} />
        </AuthCard>
      </div>
      {isEmailSent && <EmailSentOverlay />}
    </>
  );
}
