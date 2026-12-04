import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddIcon, ArrowDropDownIcon, WorkspacesIcon } from "@/components/icons";

import { ChannelList } from "./ChannelList";

export function ChannelsMenu() {
  return (
    <section className="flex flex-col gap-[25px]">
      <div className="flex h-[46px] items-center justify-between py-[3px]">
        <h3 className="flex items-center gap-[15px] py-[5px] pr-2.5 text-xl leading-[27px] font-bold text-black">
          <ArrowDropDownIcon className="size-[30px] shrink-0" />
          <span className="flex items-center gap-2.5">
            <WorkspacesIcon className="size-6 shrink-0" />
            Channels
          </span>
        </h3>
        <AddChannelButton />
      </div>
      <ChannelList />
    </section>
  );
}

function AddChannelButton() {
  return (
    <button
      type="button"
      aria-label="Channel hinzufügen"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-full text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <AddIcon className="relative size-6" />
    </button>
  );
}
