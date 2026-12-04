import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { AddCircleIcon, TagIcon } from "@/components/icons";

const OPEN_SAMPLE_CHANNEL = "Entwicklerteam";

export function ChannelList() {
  return (
    <div className="flex flex-col gap-[13px]">
      <ul aria-label="Channels" className="flex flex-col gap-[13px] pl-[25px]">
        <li>
          <OpenChannel name={OPEN_SAMPLE_CHANNEL} />
        </li>
      </ul>
      <AddChannelRow />
    </div>
  );
}

function OpenChannel({ name }: { name: string }) {
  return (
    <button
      type="button"
      aria-current="page"
      className="bg-surface text-purple-3 hover:text-purple-1 focus-visible:outline-purple-1 flex h-[33px] cursor-pointer items-center gap-2.5 rounded-[20px] px-5 text-lg leading-[25px] font-bold transition-colors focus-visible:outline-2"
    >
      <TagIcon className="size-6 shrink-0" />
      {name}
    </button>
  );
}

function AddChannelRow() {
  return (
    <button
      type="button"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative ml-[35px] flex h-[33px] w-fit cursor-pointer items-center gap-2.5 rounded-full px-2.5 text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <AddCircleIcon className="relative size-6 shrink-0" />
      <span className="relative">Channel hinzufügen</span>
    </button>
  );
}
