import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";

import { confirmGoogleLogin } from "./googleLoginRequests";
import { openApp } from "../session/openApp";

export type OpeningApp = { kind: "opening" } | { kind: "failed"; message: string };

const OPENING: OpeningApp = { kind: "opening" };

export function useOpenAppAfterGoogleLogin(): OpeningApp {
  const router = useRouter();
  const [opening, setOpening] = useState(OPENING);

  useEffect(() => {
    let isStillWanted = true;
    void confirmGoogleLogin(api).then((confirmation) => {
      if (!isStillWanted) return;
      if (confirmation.ok) openApp(router, "member");
      else setOpening({ kind: "failed", message: confirmation.message });
    });
    return () => {
      isStillWanted = false;
    };
  }, [router]);

  return opening;
}
