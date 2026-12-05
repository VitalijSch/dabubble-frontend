import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";

import type { EmailLink, EmailLinkResult, SendLink } from "./emailLink";

export type EmailLinkAnswer =
  { kind: "waiting" } | { kind: "accepted" } | { kind: "failed"; message: string };

const WAITING: EmailLinkAnswer = { kind: "waiting" };

export function useEmailLinkAnswer({ uid, token }: EmailLink, sendOnce: SendLink): EmailLinkAnswer {
  const { mutate: sendLink, data: result } = useMutation({ mutationFn: sendOnce });

  useEffect(() => {
    sendLink({ uid, token });
  }, [uid, token, sendLink]);

  return answerAfter(result);
}

function answerAfter(result: EmailLinkResult | undefined): EmailLinkAnswer {
  if (result === undefined) return WAITING;
  return result.ok ? { kind: "accepted" } : { kind: "failed", message: result.message };
}
