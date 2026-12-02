"use client";

import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";

import { prefersReducedMotion } from "@/lib/motion";

import type { NoticeTiming } from "./noticeTimings";

const EASE_OUT_CUBIC = "cubic-bezier(0.33, 1, 0.68, 1)";

const FULL_WIDTH_ON_PHONES = "right-4 bottom-4 left-4";
const IN_BOTTOM_RIGHT_CORNER = "sm:left-auto md:right-[50px] md:bottom-[50px]";

export function NoticeOverlay({
  timing,
  className,
  children,
}: {
  timing: NoticeTiming;
  className: string;
  children: ReactNode;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  useSlideInFromBeyondRightEdge(boxRef, timing);

  return (
    <div
      style={{ animationDuration: `${timing.backgroundFadeMs}ms` }}
      className="bg-surface/60 motion-safe:animate-overlay-fade fixed inset-0 z-50 overflow-hidden"
    >
      <div
        ref={boxRef}
        role="status"
        className={`bg-purple-1 absolute rounded-[30px_30px_0_30px] text-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] ${FULL_WIDTH_ON_PHONES} ${IN_BOTTOM_RIGHT_CORNER} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

function useSlideInFromBeyondRightEdge(
  boxRef: RefObject<HTMLElement | null>,
  { backgroundFadeMs, slideInMs }: NoticeTiming,
) {
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || prefersReducedMotion()) return;
    const distanceToRightEdge = window.innerWidth - box.getBoundingClientRect().left;
    const slide = box.animate(
      [{ transform: `translateX(${distanceToRightEdge}px)` }, { transform: "none" }],
      { delay: backgroundFadeMs, duration: slideInMs, easing: EASE_OUT_CUBIC, fill: "both" },
    );
    return () => slide.cancel();
  }, [boxRef, backgroundFadeMs, slideInMs]);
}
