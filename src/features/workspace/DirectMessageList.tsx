"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useId } from "react";

import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";
import { RemoveFriendButton } from "@/features/friend-removal";
import { PULSING_SHAPE } from "@/lib/skeleton";
import { NO_CONNECTION_NOTICE, RECONNECTING_NOTICE } from "@/lib/tryAgain";

import type { Friend } from "./friendRequests";
import { PersonAvatar } from "./PersonAvatar";
import { reloadFriends, useFriends } from "./useFriends";

const NO_FRIENDS_YET = "Du hast noch keine Freunde.";
const YOU_MARK = "(Du)";
const FRIENDS_MESSAGE = "pl-[45px] text-sm";
const LIST_SPACING = "flex flex-col gap-[13px] pl-[25px]";
const SHOWN_WITH_ROW =
  "transition-opacity group-hover/friend:opacity-100 group-has-focus-visible/friend:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:opacity-0";
const SKELETON_ROW_COUNT = 3;
const SKELETON_ROWS = Array.from({ length: SKELETON_ROW_COUNT }, (_, row) => row);

export function DirectMessageList() {
  const state = useFriends();

  switch (state.kind) {
    case "loading":
      return <FriendsSkeleton />;
    case "reconnecting":
      return <FriendsNotice message={RECONNECTING_NOTICE} />;
    case "noConnection":
      return <FriendsNotice message={NO_CONNECTION_NOTICE} />;
    case "loaded":
      return <LoadedFriends friends={state.friends} />;
    case "failed":
      return <FriendsError message={state.message} />;
    case "loggedOut":
      return null;
  }
}

function FriendsSkeleton() {
  return (
    <div role="status" aria-label="Direktnachrichten werden geladen" className={LIST_SPACING}>
      {SKELETON_ROWS.map((row) => (
        <span key={row} className="flex h-[58px] items-center gap-[15px] px-5 py-1">
          <span className={`${PULSING_SHAPE} size-[50px] shrink-0 rounded-full`} />
          <span className={`${PULSING_SHAPE} h-5 w-40 rounded-full`} />
        </span>
      ))}
    </div>
  );
}

function FriendsNotice({ message }: { message: string }) {
  return (
    <p role="status" className={`text-muted ${FRIENDS_MESSAGE}`}>
      {message}
    </p>
  );
}

function FriendsError({ message }: { message: string }) {
  return (
    <p role="alert" className={`text-error ${FRIENDS_MESSAGE}`}>
      {message}
    </p>
  );
}

function LoadedFriends({ friends }: { friends: Friend[] }) {
  if (friends.length === 0) {
    return <p className={`text-muted ${FRIENDS_MESSAGE}`}>{NO_FRIENDS_YET}</p>;
  }
  return <FriendList friends={friends} />;
}

function FriendList({ friends }: { friends: Friend[] }) {
  return (
    <ul aria-label="Direktnachrichten" className={LIST_SPACING}>
      {friends.map((friend) => (
        <FriendRow key={friend.id} friend={friend} />
      ))}
    </ul>
  );
}

function FriendRow({ friend }: { friend: Friend }) {
  const nameId = useId();
  const queryClient = useQueryClient();

  return (
    <li className="group/friend flex items-center justify-between gap-2">
      <FriendButton friend={friend} nameId={nameId} />
      {!friend.isYou && (
        <div className={SHOWN_WITH_ROW}>
          <RemoveFriendButton
            friend={friend}
            nameId={nameId}
            onRemoved={() => reloadFriends(queryClient)}
          />
        </div>
      )}
    </li>
  );
}

function FriendButton({ friend, nameId }: { friend: Friend; nameId: string }) {
  return (
    <button
      type="button"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative flex min-h-[58px] w-fit min-w-0 cursor-pointer items-center gap-[15px] rounded-full px-5 py-1 text-left text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <PersonAvatar picture={friend.picture} isOnline={friend.isOnline} />
      <span id={nameId} className="relative min-w-0 break-words">
        {shownNameOf(friend)}
      </span>
    </button>
  );
}

function shownNameOf(friend: Friend): string {
  return friend.isYou ? `${friend.fullName} ${YOU_MARK}` : friend.fullName;
}
