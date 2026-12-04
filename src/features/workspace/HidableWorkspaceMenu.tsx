"use client";

import { type ReactNode, useId, useState } from "react";

import { WorkspaceMenuTab } from "./WorkspaceMenuTab";

const SMOOTH_SLIDE = "duration-400 ease-in-out motion-reduce:transition-none";

export function HidableWorkspaceMenu({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true);
  const menuId = useId();

  return (
    <>
      <MenuSlide id={menuId} isOpen={isOpen}>
        {children}
      </MenuSlide>
      <WorkspaceMenuTab
        isMenuOpen={isOpen}
        menuId={menuId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      />
    </>
  );
}

function MenuSlide({ id, isOpen, children }: { id: string; isOpen: boolean; children: ReactNode }) {
  const width = isOpen
    ? "md:visible md:grid-cols-[minmax(0,1fr)]"
    : "md:invisible md:grid-cols-[minmax(0,0fr)]";
  const position = isOpen ? "translate-x-0" : "md:-translate-x-full";

  return (
    <div
      id={id}
      className={`flex min-h-0 flex-col transition-[grid-template-columns,visibility] md:grid ${SMOOTH_SLIDE} ${width}`}
    >
      <div
        className={`flex min-h-0 flex-col transition-[translate] md:w-max md:flex-row ${SMOOTH_SLIDE} ${position}`}
      >
        {children}
      </div>
    </div>
  );
}
