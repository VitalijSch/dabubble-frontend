import Image from "next/image";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { EditSquareIcon } from "@/components/icons";

const LOGO_SIZE = 60;

export function WorkspaceTitle() {
  return (
    <div className="flex h-[60px] items-center justify-between gap-[15px]">
      <div className="flex min-w-0 items-center gap-[15px]">
        <Image
          data-testid="workspace-logo"
          src="/workspace-logo.svg"
          alt=""
          width={LOGO_SIZE}
          height={LOGO_SIZE}
          className="shrink-0 rounded-full"
        />
        <h2 className="truncate text-2xl leading-[33px] font-bold text-black">Devspace</h2>
      </div>
      <NewMessageButton />
    </div>
  );
}

function NewMessageButton() {
  return (
    <button
      type="button"
      aria-label="Neue Nachricht"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <EditSquareIcon className="relative size-6" />
    </button>
  );
}
