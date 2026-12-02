import { useCallback, useEffect, useReducer, useState } from "react";

import { api } from "@/lib/api";
import { useWhenPageHidden } from "@/lib/pageHidden";

import type { EmailLink } from "../session/emailLink";
import { checkResetLink, type ResetLinkCheck } from "./passwordResetRequests";

export type ResetLinkCheckProgress = { kind: "checking" } | ResetLinkCheck;

const CHECKING: ResetLinkCheckProgress = { kind: "checking" };
const UNUSABLE: ResetLinkCheckProgress = { kind: "unusable" };

export function useResetLinkCheck({ uid, token }: EmailLink) {
  const [check, setCheck] = useState(CHECKING);
  const [attempt, countAttempt] = useReducer(nextAttempt, 0);

  const forgetCheck = useCallback(() => setCheck(CHECKING), []);
  useWhenPageHidden(forgetCheck);

  useEffect(() => {
    let isStillWanted = true;
    void checkResetLink(api, { uid, token }).then((result) => {
      if (isStillWanted) setCheck(result);
    });
    return () => {
      isStillWanted = false;
    };
  }, [uid, token, attempt]);

  function checkAgain() {
    setCheck(CHECKING);
    countAttempt();
  }

  function showLinkUnusable() {
    setCheck(UNUSABLE);
  }

  return { check, checkAgain, showLinkUnusable };
}

function nextAttempt(attempt: number): number {
  return attempt + 1;
}
