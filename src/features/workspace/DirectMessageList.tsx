"use client";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";

import type { Friend } from "./friendRequests";
import { PersonAvatar } from "./PersonAvatar";
import { useFriends } from "./useFriends";

const NO_FRIENDS: readonly Friend[] = [];

export function DirectMessageList() {
  const state = useFriends();
  const friends = state.kind === "loaded" ? state.friends : NO_FRIENDS;

  return (
    <ul aria-label="Direktnachrichten" className="flex flex-col gap-[13px] pl-[25px]">
      {friends.map((friend) => (
        <li key={friend.id}>
          <FriendButton friend={friend} />
        </li>
      ))}
    </ul>
  );
}

function FriendButton({ friend }: { friend: Friend }) {
  return (
    <button
      type="button"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative flex h-[58px] w-fit cursor-pointer items-center gap-[15px] rounded-full px-5 py-1 text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <PersonAvatar picture={friend.picture} isOnline={friend.isOnline} />
      <span className="relative">{friend.fullName}</span>
    </button>
  );
}
