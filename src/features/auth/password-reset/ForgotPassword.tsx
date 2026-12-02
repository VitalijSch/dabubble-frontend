"use client";

import { useLayoutEffect, useReducer, useState } from "react";

import { AuthCard } from "../card/AuthCard";
import { BackLink } from "../card/BackLink";
import { EMAIL_SENT_NOTICE_VISIBLE_MS, EmailSentOverlay } from "./EmailSentOverlay";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { LOGIN_PATH } from "../session/routing";
import { useGoToLoginAfterNotice } from "../card/useGoToLoginAfterNotice";

export function ForgotPassword() {
  const { isEmailSent, showEmailSent, emptyFormKey } = useEmailSentUntilLeaving();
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
          <ForgotPasswordForm key={emptyFormKey} onEmailSent={showEmailSent} />
        </AuthCard>
      </div>
      {isEmailSent && <EmailSentOverlay />}
    </>
  );
}

function useEmailSentUntilLeaving() {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [emptyFormKey, startWithEmptyForm] = useReducer(nextKey, 0);

  useLayoutEffect(() => {
    if (!isEmailSent) return;
    return () => {
      setIsEmailSent(false);
      startWithEmptyForm();
    };
  }, [isEmailSent]);

  return { isEmailSent, showEmailSent: () => setIsEmailSent(true), emptyFormKey };
}

function nextKey(key: number): number {
  return key + 1;
}
