import { useId } from "react";

import { smallPrimaryButton, smallSecondaryButton } from "@/components/styles";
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
  const buttonState = { isSending: reply.isSending, nameId };

  return (
    <div className="flex items-start gap-[15px] py-1">
      <AvatarPicture picture={invitation.picture} size={AVATAR_SIZE} alt="" />
      <div className="flex min-w-0 flex-col gap-2">
        <span id={nameId} className="text-lg leading-[25px] break-words text-black">
          {invitation.personName}
        </span>
        {!isGone && (
          <div className="flex flex-wrap gap-2">
            <ReplyButton
              label="Annehmen"
              look={smallPrimaryButton}
              onClick={reply.accept}
              {...buttonState}
            />
            <ReplyButton
              label="Ablehnen"
              look={smallSecondaryButton}
              onClick={reply.decline}
              {...buttonState}
            />
          </div>
        )}
        {problem && <ReplyProblem message={problem} />}
      </div>
    </div>
  );
}

type ReplyButtonProps = {
  label: string;
  look: string;
  nameId: string;
  isSending: boolean;
  onClick: () => void;
};

function ReplyButton({ label, look, nameId, isSending, onClick }: ReplyButtonProps) {
  return (
    <button
      type="button"
      aria-describedby={nameId}
      disabled={isSending}
      onClick={onClick}
      className={look}
    >
      {label}
    </button>
  );
}

function ReplyProblem({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-sm">
      {message}
    </p>
  );
}
