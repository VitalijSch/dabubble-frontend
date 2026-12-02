"use client";

import { useState } from "react";

import type { EmailLink } from "../session/emailLink";
import {
  PASSWORD_CHANGED_NOTICE_VISIBLE_MS,
  PasswordChangedOverlay,
} from "./PasswordChangedOverlay";
import { ResetPasswordCard } from "./ResetPasswordOutcomes";
import { useGoToLoginAfterNotice } from "../card/useGoToLoginAfterNotice";

export function SetNewPassword({
  link,
  onLinkUnusable,
}: {
  link: EmailLink;
  onLinkUnusable: () => void;
}) {
  const [isPasswordChanged, setIsPasswordChanged] = useState(false);
  const showPasswordChanged = () => setIsPasswordChanged(true);
  useGoToLoginAfterNotice({
    isShowingTheNotice: isPasswordChanged,
    visibleMs: PASSWORD_CHANGED_NOTICE_VISIBLE_MS,
  });

  return (
    <>
      <div inert={isPasswordChanged} className="contents">
        <ResetPasswordCard
          link={link}
          onPasswordChanged={showPasswordChanged}
          onLinkUnusable={onLinkUnusable}
        />
      </div>
      {isPasswordChanged && <PasswordChangedOverlay />}
    </>
  );
}
