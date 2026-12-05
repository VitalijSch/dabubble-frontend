import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { api } from "@/lib/api";
import { useFreshKeyWhenPageHidden } from "@/lib/pageHidden";

import { confirmGoogleLogin, type GoogleLoginConfirmation } from "./googleLoginRequests";
import { openApp } from "../session/openApp";

export type OpeningApp = { kind: "opening" } | { kind: "failed"; message: string };

const OPENING: OpeningApp = { kind: "opening" };
const GOOGLE_LOGIN_CONFIRMATION = "googleLoginConfirmation";

export function useOpenAppAfterGoogleLogin(): OpeningApp {
  const router = useRouter();
  const freshKey = useFreshKeyWhenPageHidden();
  const { data: confirmation } = useQuery({
    queryKey: [GOOGLE_LOGIN_CONFIRMATION, freshKey],
    queryFn: () => confirmGoogleLogin(api),
    staleTime: Infinity,
    gcTime: 0,
  });
  const isConfirmed = confirmation?.ok === true;

  useEffect(() => {
    if (isConfirmed) openApp(router, "member");
  }, [isConfirmed, router]);

  return openingOf(confirmation);
}

function openingOf(confirmation: GoogleLoginConfirmation | undefined): OpeningApp {
  if (confirmation === undefined || confirmation.ok) return OPENING;
  return { kind: "failed", message: confirmation.message };
}
