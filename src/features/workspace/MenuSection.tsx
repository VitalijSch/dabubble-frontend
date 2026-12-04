"use client";

import { type ReactNode, useId, useState } from "react";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { ArrowDropDownIcon } from "@/components/icons";

type MenuSectionProps = { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode };

export function MenuSection({ title, icon, action, children }: MenuSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const contentId = useId();

  return (
    <section>
      <div className="flex h-[46px] items-center justify-between py-[3px]">
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={contentId}
            onClick={() => setIsOpen((wasOpen) => !wasOpen)}
            className={`group hover:text-purple-1 focus-visible:outline-purple-1 relative flex h-10 cursor-pointer items-center gap-[15px] rounded-[15px] pr-2.5 text-xl leading-[27px] font-bold text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
          >
            <SectionArrow isOpen={isOpen} />
            <span className="relative flex items-center gap-2.5">
              {icon}
              {title}
            </span>
          </button>
        </h3>
        {action}
      </div>
      <SectionContent id={contentId} isOpen={isOpen}>
        {children}
      </SectionContent>
    </section>
  );
}

function SectionArrow({ isOpen }: { isOpen: boolean }) {
  const arrowTurn = isOpen ? "group-hover:translate-y-0.5" : "-rotate-90";

  return (
    <ArrowDropDownIcon
      className={`relative size-[30px] shrink-0 transition-[translate,rotate] duration-300 ease-out group-active:scale-90 motion-reduce:transition-none ${arrowTurn}`}
    />
  );
}

function SectionContent({
  id,
  isOpen,
  children,
}: {
  id: string;
  isOpen: boolean;
  children: ReactNode;
}) {
  const openness = isOpen
    ? "visible grid-rows-[1fr] opacity-100"
    : "invisible grid-rows-[0fr] opacity-0";

  return (
    <div
      id={id}
      className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${openness}`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="pt-[25px]">{children}</div>
      </div>
    </div>
  );
}
