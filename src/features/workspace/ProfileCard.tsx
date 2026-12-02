import { type ReactNode, type Ref, useId } from "react";

import { AvatarPicture } from "./AvatarPicture";
import { GROWING_HOVER_PILL } from "./hoverBackgrounds";
import { CloseIcon, MailIcon } from "./icons";
import type { LoggedInUser } from "./loggedInUserRequests";
import { POPUP_BELOW_PROFILE_MENU, popupVisibility } from "./popup";

const PICTURE_SIZE = 200;
const NO_EMAIL_FOR_GUESTS = "Gastzugang ohne E-Mail-Adresse";
const ROUND_ICON_BUTTON =
  "hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-colors focus-visible:outline-2";

type ProfileCardProps = {
  isShown: boolean;
  user: LoggedInUser;
  closeButtonRef: Ref<HTMLButtonElement>;
  onClose: () => void;
};

export function ProfileCard({ isShown, user, closeButtonRef, onClose }: ProfileCardProps) {
  const titleId = useId();
  const editButton = user.isGuest ? undefined : <EditButton />;
  const emailLine = user.isGuest ? <GuestNote /> : <EmailText email={user.email} />;

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      data-testid="profile-card"
      className={`${POPUP_BELOW_PROFILE_MENU} flex w-[500px] max-w-[calc(100vw-32px)] flex-col gap-[38px] px-6 py-8 sm:px-10 sm:py-[45px] ${popupVisibility(isShown)}`}
    >
      <ProfileCardTitle titleId={titleId} closeButtonRef={closeButtonRef} onClose={onClose} />
      <div className="flex justify-center">
        <AvatarPicture picture={user.picture} size={PICTURE_SIZE} />
      </div>
      <NameAndStatus fullName={user.fullName} editButton={editButton} />
      <EmailAddress>{emailLine}</EmailAddress>
    </section>
  );
}

function ProfileCardTitle({
  titleId,
  closeButtonRef,
  onClose,
}: {
  titleId: string;
  closeButtonRef: Ref<HTMLButtonElement>;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h2 id={titleId} className="text-2xl leading-[33px] font-bold text-black">
        Profil
      </h2>
      <button
        ref={closeButtonRef}
        type="button"
        aria-label="Schließen"
        onClick={onClose}
        className={ROUND_ICON_BUTTON}
      >
        <CloseIcon className="size-6" />
      </button>
    </div>
  );
}

function NameAndStatus({ fullName, editButton }: { fullName: string; editButton: ReactNode }) {
  return (
    <div className="flex flex-col gap-[15px]">
      <div className="flex items-center justify-between gap-4">
        <p className="min-w-0 text-[28px] leading-[38px] font-bold break-words text-black sm:text-[32px] sm:leading-[44px]">
          {fullName}
        </p>
        {editButton}
      </div>
      <OnlineStatus />
    </div>
  );
}

function EditButton() {
  return (
    <button
      type="button"
      className={`text-purple-3 hover:text-purple-1 focus-visible:outline-purple-1 relative shrink-0 cursor-pointer rounded-full text-lg leading-[25px] font-semibold transition-[color,scale] duration-200 focus-visible:outline-2 focus-visible:outline-offset-[6px] active:scale-95 motion-reduce:transition-none ${GROWING_HOVER_PILL}`}
    >
      Bearbeiten
    </button>
  );
}

function OnlineStatus() {
  return (
    <p className="text-online flex items-center gap-[15px] text-xl leading-[27px]">
      <span className="bg-online size-4 rounded-full" />
      Online
    </p>
  );
}

function EmailAddress({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[70px] flex-col gap-[15px]">
      <p className="flex items-center gap-5 text-xl leading-[27px] font-bold text-black">
        <MailIcon className="size-[30px] shrink-0" />
        E-Mail-Adresse
      </p>
      {children}
    </div>
  );
}

function EmailText({ email }: { email: string }) {
  return <p className="text-link pl-[50px] text-lg leading-[1.2] font-medium break-all">{email}</p>;
}

function GuestNote() {
  return <p className="text-muted pl-[50px] text-lg leading-[1.2]">{NO_EMAIL_FOR_GUESTS}</p>;
}
