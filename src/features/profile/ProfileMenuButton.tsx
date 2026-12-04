import type { Ref } from "react";

import { GROWING_HOVER_CIRCLE } from "@/components/hoverBackgrounds";
import { ArrowDownIcon } from "@/components/icons";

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
