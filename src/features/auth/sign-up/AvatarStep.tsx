"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/AuthCard";
import { BackLink } from "@/components/BackLink";

import { ACCOUNT_CREATED_NOTICE_VISIBLE_MS, AccountCreatedOverlay } from "./AccountCreatedOverlay";
import { AvatarPicker } from "./AvatarPicker";
import { SIGN_UP_PATH } from "../session/routing";
import { useSignUp } from "./SignUpContext";
import type { SignUpDetails } from "./signUpChecks";
import { useGoToLoginAfterNotice } from "../card/useGoToLoginAfterNotice";

type CreatedAccount = { details: SignUpDetails; verificationEmailSentTo: string };

export function AvatarStep() {
  const { details, finishSignUp } = useSignUp();
  const [created, setCreated] = useState<CreatedAccount>();
  const signsUpAgain = created && details && created.details !== details;
  if (signsUpAgain) setCreated(undefined);

  useSendBackToFirstStep(!details && !created);
  useGoToLoginAfterNotice({
    isShowingTheNotice: created !== undefined,
    visibleMs: ACCOUNT_CREATED_NOTICE_VISIBLE_MS,
    onLeave: () => {
      finishSignUp();
      setCreated(undefined);
    },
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
