import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { leaveApp } from "@/features/auth";

export function useLeaveAppWhenLoggedOut(isLoggedOut: boolean) {
  const router = useRouter();

  useEffect(() => {
    if (isLoggedOut) leaveApp(router);
  }, [isLoggedOut, router]);
}
