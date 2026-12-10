import { AccountCircleIcon } from "@/components/icons";
import { InviteFriendButton } from "@/features/friend-invitations";

import { DirectMessageList } from "./DirectMessageList";
import { MenuSection } from "./MenuSection";

export function DirectMessagesMenu() {
  return (
    <MenuSection
      title="Direktnachrichten"
      icon={<AccountCircleIcon className="size-6 shrink-0" />}
      action={<InviteFriendButton />}
    >
      <DirectMessageList />
    </MenuSection>
  );
}
