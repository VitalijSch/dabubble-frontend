import { AvatarPicture } from "@/features/avatars";

import type { ReceivedInvitation } from "./receivedInvitationRequests";

const AVATAR_SIZE = 50;

export function ReceivedInvitationRow({ invitation }: { invitation: ReceivedInvitation }) {
  return (
    <div className="flex items-center gap-[15px] py-1">
      <AvatarPicture picture={invitation.picture} size={AVATAR_SIZE} alt="" />
      <span className="min-w-0 text-lg leading-[25px] break-words text-black">
        {invitation.personName}
      </span>
    </div>
  );
}
