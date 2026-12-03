"use client";

import { type KeyboardEvent, type ReactNode, type RefObject, useEffect, useRef } from "react";

import type { AvatarId } from "@/lib/avatars";

import { AvatarsOnCircle } from "./AvatarsOnCircle";
import { AvatarPackIcon } from "./icons";

const SPRING = "ease-[cubic-bezier(0.34,1.56,0.64,1)]";
const CIRCLE_SIZES =
  "[--orbit:102px] [--avatar-on-circle:56px] sm:[--orbit:140px] sm:[--avatar-on-circle:72px]";
const PICTURE_WHILE_OPEN = "pointer-events-none scale-55";
const PICTURE_WHILE_CLOSED = "scale-100";
const OPENER_WHILE_OPEN =
  "invisible scale-50 opacity-0 transition-[background-color,scale,opacity,visibility]";
const OPENER_WHILE_CLOSED = "scale-100 opacity-100 transition-[background-color,scale,opacity]";
const ORBIT_WHILE_OPEN = "scale-100 rotate-0 opacity-100";
const ORBIT_WHILE_CLOSED = "scale-60 -rotate-60 opacity-0";

type AvatarCircleProps = {
  size: number;
  chosenId: AvatarId | undefined;
  isOpen: boolean;
  onOpen: () => void;
  onChoose: (id: AvatarId) => void;
  onClose: () => void;
  children: ReactNode;
};

export function AvatarCircle({
  size,
  chosenId,
  isOpen,
  onOpen,
  onChoose,
  onClose,
  children,
}: AvatarCircleProps) {
  const openerRef = useRef<HTMLButtonElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  useMoveFocusWithTheCircle(isOpen, openerRef, circleRef);

  function closeOnEscape(event: KeyboardEvent) {
    const isEscapeWhileOpen = isOpen && event.key === "Escape";
    if (!isEscapeWhileOpen) return;
    event.preventDefault();
    onClose();
  }

  return (
    <div onKeyDown={closeOnEscape} className={`relative z-20 ${CIRCLE_SIZES}`}>
      <ShrinkingPicture size={size} isOpen={isOpen}>
        {children}
      </ShrinkingPicture>
      <div
        style={{ width: size, height: size }}
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2"
      >
        <Orbit isOpen={isOpen} />
        <OpenButton ref={openerRef} isOpen={isOpen} onOpen={onOpen} />
        <AvatarsOnCircle ref={circleRef} isOpen={isOpen} chosenId={chosenId} onChoose={onChoose} />
      </div>
    </div>
  );
}

function useMoveFocusWithTheCircle(
  isOpen: boolean,
  opener: RefObject<HTMLButtonElement | null>,
  circle: RefObject<HTMLDivElement | null>,
) {
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (isOpen) circle.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
    else if (isFocusInsideOrLost(circle.current)) opener.current?.focus();
  }, [isOpen, opener, circle]);
}

function isFocusInsideOrLost(circle: HTMLElement | null): boolean {
  const focused = document.activeElement;
  return focused === document.body || (circle?.contains(focused) ?? false);
}

function ShrinkingPicture({
  size,
  isOpen,
  children,
}: {
  size: number;
  isOpen: boolean;
  children: ReactNode;
}) {
  const look = isOpen ? PICTURE_WHILE_OPEN : PICTURE_WHILE_CLOSED;

  return (
    <div
      inert={isOpen}
      style={{ transformOrigin: `50% ${size / 2}px` }}
      className={`transition-[scale] duration-500 motion-reduce:transition-none ${SPRING} ${look}`}
    >
      {children}
    </div>
  );
}

function Orbit({ isOpen }: { isOpen: boolean }) {
  const look = isOpen ? ORBIT_WHILE_OPEN : ORBIT_WHILE_CLOSED;

  return (
    <span
      aria-hidden="true"
      className={`border-line absolute top-1/2 left-1/2 size-[calc(var(--orbit)*2)] -translate-1/2 rounded-full border-[1.5px] border-dashed transition-[scale,rotate,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity ${look}`}
    />
  );
}

function OpenButton({
  ref,
  isOpen,
  onOpen,
}: {
  ref: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  onOpen: () => void;
}) {
  const look = isOpen ? OPENER_WHILE_OPEN : OPENER_WHILE_CLOSED;

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Avatar aus der Liste wählen"
      aria-expanded={isOpen}
      onClick={onOpen}
      className={`bg-purple-3 hover:bg-purple-2 focus-visible:outline-purple-1 pointer-events-auto absolute bottom-1 left-1 flex size-11 cursor-pointer items-center justify-center rounded-full text-white shadow-md ring-4 ring-white duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none ${look}`}
    >
      <AvatarPackIcon className="size-6" />
    </button>
  );
}
