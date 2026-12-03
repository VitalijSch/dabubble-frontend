import Image from "next/image";
import type { CSSProperties, KeyboardEvent, RefObject } from "react";

import { type AvatarId, AVATARS } from "@/lib/avatars";

import { neighbourIndex, placeOnCircle } from "./circlePlaces";

const AVATAR_FILE_SIZE_SHOWN = 72;
const OPEN_STAGGER_MS = 45;
const CLOSE_STAGGER_MS = 30;
const LAST_INDEX = AVATARS.length - 1;
const FOLDED_BEHIND_THE_PICTURE = "translate(0px, 0px) scale(0.3) rotate(-90deg)";
const STEP_OF_ARROW_KEY: Partial<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};
const CIRCLE_WHILE_OPEN = "";
const CIRCLE_WHILE_CLOSED = "invisible transition-[visibility] duration-700";
const AVATAR_WHILE_OPEN = "opacity-100";
const AVATAR_WHILE_CLOSED = "opacity-0";

type AvatarsOnCircleProps = {
  ref: RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  chosenId: AvatarId | undefined;
  onChoose: (id: AvatarId) => void;
};

export function AvatarsOnCircle({ ref, isOpen, chosenId, onChoose }: AvatarsOnCircleProps) {
  const chosenIndex = AVATARS.findIndex((avatar) => avatar.id === chosenId);
  const firstFocusedIndex = Math.max(chosenIndex, 0);
  const look = isOpen ? CIRCLE_WHILE_OPEN : CIRCLE_WHILE_CLOSED;

  function moveFocusWithArrowKeys(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP_OF_ARROW_KEY[event.key];
    if (step === undefined) return;
    event.preventDefault();
    focusNeighbour(event.currentTarget, step);
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Avatare zur Auswahl"
      onKeyDown={moveFocusWithArrowKeys}
      className={`absolute inset-0 ${look}`}
    >
      {AVATARS.map((avatar, index) => (
        <AvatarOnCircle
          key={avatar.id}
          number={index + 1}
          src={avatar.src}
          isChosen={avatar.id === chosenId}
          isFirstFocused={index === firstFocusedIndex}
          style={placementOf(index, isOpen)}
          isOpen={isOpen}
          onChoose={() => onChoose(avatar.id)}
        />
      ))}
    </div>
  );
}

function focusNeighbour(circle: HTMLElement, step: number) {
  const avatars = [...circle.querySelectorAll("button")];
  const focusedIndex = avatars.findIndex((avatar) => avatar === document.activeElement);
  avatars[neighbourIndex(focusedIndex, step, avatars.length)]?.focus();
}

function placementOf(index: number, isOpen: boolean): CSSProperties {
  if (!isOpen) {
    return {
      transform: FOLDED_BEHIND_THE_PICTURE,
      transitionDelay: `${(LAST_INDEX - index) * CLOSE_STAGGER_MS}ms`,
    };
  }
  const { x, y } = placeOnCircle(index, AVATARS.length);
  return {
    transform: `translate(calc(${x} * var(--orbit)), calc(${y} * var(--orbit)))`,
    transitionDelay: `${index * OPEN_STAGGER_MS}ms`,
  };
}

type AvatarOnCircleProps = {
  number: number;
  src: string;
  isChosen: boolean;
  isFirstFocused: boolean;
  isOpen: boolean;
  style: CSSProperties;
  onChoose: () => void;
};

function AvatarOnCircle({
  number,
  src,
  isChosen,
  isFirstFocused,
  isOpen,
  style,
  onChoose,
}: AvatarOnCircleProps) {
  const look = isOpen ? AVATAR_WHILE_OPEN : AVATAR_WHILE_CLOSED;

  return (
    <button
      type="button"
      aria-pressed={isChosen}
      tabIndex={isFirstFocused ? 0 : -1}
      style={style}
      onClick={onChoose}
      className={`group focus-visible:outline-purple-1 pointer-events-auto absolute top-[calc(50%-var(--avatar-on-circle)/2)] left-[calc(50%-var(--avatar-on-circle)/2)] size-(--avatar-on-circle) cursor-pointer rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-opacity ${look}`}
    >
      <Image
        src={src}
        alt={`Avatar ${number}`}
        width={AVATAR_FILE_SIZE_SHOWN}
        height={AVATAR_FILE_SIZE_SHOWN}
        className="size-full"
      />
      <RingWhenHoveredOrChosen />
    </button>
  );
}

function RingWhenHoveredOrChosen() {
  return (
    <span
      aria-hidden="true"
      className="group-hover:ring-line group-aria-pressed:ring-purple-1! pointer-events-none absolute inset-0.5 rounded-full ring-2 ring-transparent transition-shadow"
    />
  );
}
