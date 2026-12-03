import { useEffect, useState } from "react";

import type { EmailLink, EmailLinkResult, SendLink } from "./emailLink";

export type EmailLinkAnswer =
  { kind: "waiting" } | { kind: "accepted" } | { kind: "failed"; message: string };

const WAITING: EmailLinkAnswer = { kind: "waiting" };

export function useEmailLinkAnswer({ uid, token }: EmailLink, sendOnce: SendLink): EmailLinkAnswer {
  const [answer, setAnswer] = useState(WAITING);

  useEffect(() => {
    let isStillWanted = true;
    void sendOnce({ uid, token }).then((result) => {
      if (isStillWanted) setAnswer(answerAfter(result));
    });
    return () => {
      isStillWanted = false;
    };
  }, [uid, token, sendOnce]);

  return answer;
}

function answerAfter(result: EmailLinkResult): EmailLinkAnswer {
  return result.ok ? { kind: "accepted" } : { kind: "failed", message: result.message };
}
