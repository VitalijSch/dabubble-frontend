import { useEffect, useReducer, useState } from "react";

import { api } from "@/lib/api";

import type { EmailLink } from "./emailLink";
import { checkResetLink, type ResetLinkCheck } from "./passwordResetRequests";

export type ResetLinkCheckProgress = { kind: "checking" } | ResetLinkCheck;

const CHECKING: ResetLinkCheckProgress = { kind: "checking" };

export function useResetLinkCheck({ uid, token }: EmailLink) {
  const [check, setCheck] = useState(CHECKING);
  const [attempt, countAttempt] = useReducer(nextAttempt, 0);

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

  return { check, checkAgain };
}

function nextAttempt(attempt: number): number {
  return attempt + 1;
}
