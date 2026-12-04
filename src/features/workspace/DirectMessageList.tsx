import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import type { AvatarId } from "@/lib/avatars";

import { PersonAvatar } from "./PersonAvatar";

type SamplePerson = { name: string; isYou: boolean; avatar: AvatarId; isOnline: boolean };

const SAMPLE_PEOPLE: readonly SamplePerson[] = [
  { name: "Frederik Beck", isYou: true, avatar: "avatar_2", isOnline: true },
  { name: "Sofia Müller", isYou: false, avatar: "avatar_1", isOnline: true },
  { name: "Noah Braun", isYou: false, avatar: "avatar_6", isOnline: true },
  { name: "Elise Roth", isYou: false, avatar: "avatar_5", isOnline: false },
  { name: "Elias Neumann", isYou: false, avatar: "avatar_3", isOnline: true },
  { name: "Steffen Hoffmann", isYou: false, avatar: "avatar_4", isOnline: true },
];

export function DirectMessageList() {
  return (
    <ul aria-label="Direktnachrichten" className="flex flex-col gap-[13px] pl-[25px]">
      {SAMPLE_PEOPLE.map((person) => (
        <li key={person.name}>
          <PersonButton person={person} />
        </li>
      ))}
    </ul>
  );
}

function PersonButton({ person }: { person: SamplePerson }) {
  const shownName = person.isYou ? `${person.name} (Du)` : person.name;

  return (
    <button
      type="button"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative flex h-[58px] w-fit cursor-pointer items-center gap-[15px] rounded-full px-5 py-1 text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <PersonAvatar avatar={person.avatar} isOnline={person.isOnline} />
      <span className="relative">{shownName}</span>
    </button>
  );
}
