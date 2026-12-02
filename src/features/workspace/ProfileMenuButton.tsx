import type { Ref } from "react";

import { ArrowDownIcon } from "./ArrowDownIcon";

const GROWING_HOVER_CIRCLE =
  "before:bg-purple-1/10 before:absolute before:-inset-[7px] before:scale-50 before:rounded-full before:opacity-0 before:transition before:duration-200 hover:before:scale-100 hover:before:opacity-100 active:before:bg-purple-1/20";

export function ProfileMenuButton({
  ref,
  isOpen,
  dropdownId,
  onClick,
}: {
  ref: Ref<HTMLButtonElement>;
  isOpen: boolean;
  dropdownId: string;
  onClick: () => void;
}) {
  const arrowTurn = isOpen ? "rotate-180 text-purple-1" : "group-hover:translate-y-0.5";

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Profilmenü"
      aria-expanded={isOpen}
      aria-controls={dropdownId}
      onClick={onClick}
      className={`group hover:text-purple-1 focus-visible:outline-purple-1 relative size-[30px] shrink-0 cursor-pointer rounded-full text-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-[7px] ${GROWING_HOVER_CIRCLE}`}
    >
      <ArrowDownIcon
        className={`relative size-[30px] transition-[translate,rotate,color] duration-300 ease-out motion-reduce:transition-none ${arrowTurn}`}
      />
    </button>
  );
}
