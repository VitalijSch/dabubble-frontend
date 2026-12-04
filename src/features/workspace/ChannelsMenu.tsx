import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddIcon, WorkspacesIcon } from "@/components/icons";

import { ChannelList } from "./ChannelList";
import { MenuSection } from "./MenuSection";

export function ChannelsMenu() {
  return (
    <MenuSection
      title="Channels"
      icon={<WorkspacesIcon className="size-6 shrink-0" />}
      action={<AddChannelButton />}
    >
      <ChannelList />
    </MenuSection>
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
