import { useId } from "react";

import { AvatarPicture } from "@/features/avatars";

import type { Invitation } from "./invitationsAnswer";

const AVATAR_SIZE = 50;

type InvitationButton = { label: string; look: string; onClick: () => void };

type InvitationRowProps = {
  invitation: Invitation;
  buttons: InvitationButton[];
  isSending: boolean;
  problem?: string;
};

export function InvitationRow({ invitation, buttons, isSending, problem }: InvitationRowProps) {
  const nameId = useId();

  return (
    <div className="flex items-start gap-[15px] py-1">
      <AvatarPicture picture={invitation.picture} size={AVATAR_SIZE} alt="" />
      <div className="flex min-w-0 flex-col gap-2">
        <span id={nameId} className="text-lg leading-[25px] break-words text-black">
          {invitation.personName}
        </span>
        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {buttons.map(({ label, look, onClick }) => (
              <button
                key={label}
                type="button"
                aria-describedby={nameId}
                disabled={isSending}
                onClick={onClick}
                className={look}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {problem && <InvitationProblem message={problem} />}
      </div>
    </div>
  );
}

function InvitationProblem({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-sm">
      {message}
    </p>
  );
}
