"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { BackLink } from "@/components/BackLink";
import { canGoBackInApp } from "@/lib/history";

const MAIN_MOUSE_BUTTON = 0;

export function BackToPreviousPageLink({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter();

  function goBackWhenPossible(event: MouseEvent<HTMLAnchorElement>) {
    if (!isPlainClick(event) || !canGoBackInApp()) return;
    event.preventDefault();
    router.back();
  }

  return <BackLink href={fallbackHref} onClick={goBackWhenPossible} />;
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  return event.button === MAIN_MOUSE_BUTTON && !opensElsewhere;
}
