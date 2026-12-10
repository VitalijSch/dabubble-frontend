import { AccountCircleIcon } from "@/components/icons";
import { InviteFriendButton, InviteFriendDialogProvider } from "@/features/friend-invitations";

import { DirectMessageList } from "./DirectMessageList";
import { MenuSection } from "./MenuSection";

export function DirectMessagesMenu() {
  return (
    <InviteFriendDialogProvider>
      <MenuSection
        title="Direktnachrichten"
        icon={<AccountCircleIcon className="size-6 shrink-0" />}
        action={<InviteFriendButton />}
      >
        <DirectMessageList />
      </MenuSection>
    </InviteFriendDialogProvider>
  );
}
