import { useId } from "react";

import { smallPrimaryButton } from "@/components/styles";
import { AvatarPicture } from "@/features/avatars";

import type { ReceivedInvitation } from "./receivedInvitationRequests";
import { useReplyToInvitation } from "./useReplyToInvitation";

const AVATAR_SIZE = 50;

type ReceivedInvitationRowProps = { invitation: ReceivedInvitation; onBecameFriends: () => void };

export function ReceivedInvitationRow({ invitation, onBecameFriends }: ReceivedInvitationRowProps) {
  const nameId = useId();
  const reply = useReplyToInvitation({ invitationId: invitation.id, onBecameFriends });
  const isGone = reply.result?.kind === "gone";
  const problem = reply.result?.kind === "delivered" ? undefined : reply.result?.message;

  return (
    <div className="flex items-start gap-[15px] py-1">
      <AvatarPicture picture={invitation.picture} size={AVATAR_SIZE} alt="" />
      <div className="flex min-w-0 flex-col gap-2">
        <span id={nameId} className="text-lg leading-[25px] break-words text-black">
          {invitation.personName}
        </span>
        {!isGone && (
          <button
            type="button"
            aria-describedby={nameId}
            disabled={reply.isSending}
            onClick={reply.accept}
            className={`${smallPrimaryButton} self-start`}
          >
            Annehmen
          </button>
        )}
        {problem && <ReplyProblem message={problem} />}
      </div>
    </div>
  );
}

function ReplyProblem({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-sm">
      {message}
    </p>
  );
}
