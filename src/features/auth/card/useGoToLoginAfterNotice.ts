import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useTransition } from "react";

import { LOGIN_PATH } from "../session/routing";

type NoticeBeforeLogin = {
  isShowingTheNotice: boolean;
  visibleMs: number;
  onLeave?: () => void;
};

export function useGoToLoginAfterNotice({
  isShowingTheNotice,
  visibleMs,
  onLeave,
}: NoticeBeforeLogin) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const leaveForLogin = useEffectEvent(() =>
    startTransition(() => {
      router.replace(LOGIN_PATH);
      onLeave?.();
    }),
  );

  useEffect(() => {
    if (!isShowingTheNotice) return;
    const timer = setTimeout(leaveForLogin, visibleMs);
    return () => clearTimeout(timer);
  }, [isShowingTheNotice, visibleMs]);
}
