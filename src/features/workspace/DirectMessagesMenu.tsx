"use client";

import { useQueryClient } from "@tanstack/react-query";

import { AccountCircleIcon } from "@/components/icons";
import {
  InviteFriendButton,
  InviteFriendDialogProvider,
  InviteFriendRow,
  reloadInvitations,
} from "@/features/friend-invitations";

import { DirectMessageList } from "./DirectMessageList";
import { MenuSection } from "./MenuSection";
import { reloadFriendsAndInvitations } from "./reloadFriendsAndInvitations";

export function DirectMessagesMenu() {
  const queryClient = useQueryClient();

  return (
    <InviteFriendDialogProvider
      onInvitationSent={() => reloadInvitations(queryClient)}
      onBecameFriends={() => reloadFriendsAndInvitations(queryClient)}
    >
      <MenuSection
        title="Direktnachrichten"
        icon={<AccountCircleIcon className="size-6 shrink-0" />}
        action={<InviteFriendButton />}
      >
        <div className="flex flex-col gap-[13px]">
          <DirectMessageList />
          <InviteFriendRow />
        </div>
      </MenuSection>
    </InviteFriendDialogProvider>
  );
}
