import type { Ref } from "react";

import { PopupDialog } from "@/components/PopupDialog";
import { primaryButton, secondaryButton } from "@/components/styles";

import { useRemoveFriend } from "./useRemoveFriend";

export type RemovableFriend = { id: number; fullName: string };

type RemoveFriendDialogProps = {
  ref: Ref<HTMLDialogElement>;
  friend: RemovableFriend;
  onClose: () => void;
  onRemoved: () => void;
};

export function RemoveFriendDialog({ ref, friend, onClose, onRemoved }: RemoveFriendDialogProps) {
  const removal = useRemoveFriend({ friendId: friend.id, onRemoved });

  return (
    <PopupDialog
      ref={ref}
      title="Freund entfernen"
      onClose={onClose}
      onClosed={removal.forgetProblem}
    >
      <p className="text-lg leading-[1.3] break-words text-black">{questionAbout(friend)}</p>
      {removal.problem && <RemovalProblem message={removal.problem} />}
      <div className="flex flex-wrap justify-end gap-4">
        <button
          type="button"
          disabled={removal.isSending}
          onClick={onClose}
          className={secondaryButton}
        >
          Abbrechen
        </button>
        <button
          type="button"
          disabled={removal.isSending}
          onClick={removal.remove}
          className={primaryButton}
        >
          Entfernen
        </button>
      </div>
    </PopupDialog>
  );
}

function questionAbout(friend: RemovableFriend): string {
  return `Möchtest du ${friend.fullName} wirklich entfernen? Ihr seht euch dann nicht mehr in euren Direktnachrichten. Du kannst später wieder eine Einladung senden.`;
}

function RemovalProblem({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-sm">
      {message}
    </p>
  );
}
