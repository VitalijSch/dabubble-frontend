import { useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";

import { type EmailLink, keyOfLink } from "../session/emailLink";
import { checkResetLink, type ResetLinkCheck } from "./passwordResetRequests";

export type ResetLinkCheckProgress = { kind: "checking" } | ResetLinkCheck;

const CHECKING: ResetLinkCheckProgress = { kind: "checking" };
const UNUSABLE: ResetLinkCheck = { kind: "unusable" };
const RESET_LINK_CHECK = "resetLinkCheck";

export function useResetLinkCheck(link: EmailLink) {
  const freshKey = useFreshKeyWhenPageHidden();
  const queryClient = useQueryClient();
  const queryKey = [RESET_LINK_CHECK, keyOfLink(link), freshKey];
  const { data: check = CHECKING } = useQuery({
    queryKey,
    queryFn: () => checkResetLink(api, link),
    staleTime: Infinity,
  });

  function checkAgain() {
    void queryClient.resetQueries({ queryKey, exact: true });
  }

  function showLinkUnusable() {
    queryClient.setQueryData<ResetLinkCheck>(queryKey, UNUSABLE);
  }

  return { check, checkAgain, showLinkUnusable };
}
