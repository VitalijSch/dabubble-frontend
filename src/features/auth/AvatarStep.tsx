"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useTransition } from "react";

import { ACCOUNT_CREATED_NOTICE_VISIBLE_MS, AccountCreatedOverlay } from "./AccountCreatedOverlay";
import { AuthCard } from "./AuthCard";
import { BackLink } from "./BackLink";
import { AvatarPicker } from "./AvatarPicker";
import { LOGIN_PATH, SIGN_UP_PATH } from "./routing";
import { useSignUp } from "./SignUpContext";
import type { SignUpDetails } from "./signUpChecks";

type CreatedAccount = { details: SignUpDetails; verificationEmailSentTo: string };

export function AvatarStep() {
  const { details, finishSignUp } = useSignUp();
  const [created, setCreated] = useState<CreatedAccount>();
  const signsUpAgain = created && details && created.details !== details;
  if (signsUpAgain) setCreated(undefined);

  useSendBackToFirstStep(!details && !created);
  useGoToLoginAfterTheNotice(created !== undefined, () => {
    finishSignUp();
    setCreated(undefined);
  });

  if (!details) return null;

  return (
    <>
      <div inert={created !== undefined} className="contents">
        <AuthCard title="Wähle deinen Avatar" backLink={<BackLink href={SIGN_UP_PATH} />}>
          <AvatarPicker
            details={details}
            onCreated={(verificationEmailSentTo) =>
              setCreated({ details, verificationEmailSentTo })
            }
          />
        </AuthCard>
      </div>
      {created && <AccountCreatedOverlay email={created.verificationEmailSentTo} />}
    </>
  );
}

function useSendBackToFirstStep(hasNoDetails: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (hasNoDetails) router.replace(SIGN_UP_PATH);
  }, [hasNoDetails, router]);
}

function useGoToLoginAfterTheNotice(isShowingTheNotice: boolean, forgetSignUp: () => void) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const leaveForLoginWhileForgettingSignUp = useEffectEvent(() =>
    startTransition(() => {
      router.replace(LOGIN_PATH);
      forgetSignUp();
    }),
  );

  useEffect(() => {
    if (!isShowingTheNotice) return;
    const timer = setTimeout(leaveForLoginWhileForgettingSignUp, ACCOUNT_CREATED_NOTICE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [isShowingTheNotice]);
}
