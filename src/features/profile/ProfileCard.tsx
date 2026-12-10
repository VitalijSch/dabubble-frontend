import { type ReactNode, type Ref, useId } from "react";

import { GROWING_HOVER_PILL } from "@/components/hoverBackgrounds";
import { MailIcon } from "@/components/icons";
import { PopupTitle } from "@/components/PopupTitle";

import type { LoggedInUser } from "./loggedInUserRequests";
import { POPUP_BELOW_PROFILE_MENU, popupVisibility } from "./popup";
import { UserPicture } from "./UserPicture";

export const PROFILE_PICTURE_SIZE = 200;
const NO_EMAIL_FOR_GUESTS = "Gastzugang ohne E-Mail-Adresse";

type ProfileCardProps = {
  isShown: boolean;
  user: LoggedInUser;
  closeButtonRef: Ref<HTMLButtonElement>;
  editButtonRef: Ref<HTMLButtonElement>;
  onClose: () => void;
  onEdit: () => void;
};

export function ProfileCard({
  isShown,
  user,
  closeButtonRef,
  editButtonRef,
  onClose,
  onEdit,
}: ProfileCardProps) {
  const titleId = useId();
  const editButton = user.hasPassword ? (
    <EditButton ref={editButtonRef} onClick={onEdit} />
  ) : undefined;
  const emailLine = user.isGuest ? <GuestNote /> : <EmailText email={user.email} />;
  const isEmailWaitingForLink = user.pendingEmail !== "";

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      data-testid="profile-card"
      className={`${POPUP_BELOW_PROFILE_MENU} flex w-[500px] max-w-[calc(100vw-32px)] flex-col gap-[38px] px-6 py-8 sm:px-10 sm:py-[45px] ${popupVisibility(isShown)}`}
    >
      <PopupTitle
        title="Profil"
        titleId={titleId}
        closeButtonRef={closeButtonRef}
        onClose={onClose}
      />
      <div className="flex justify-center">
        <UserPicture picture={user.picture} size={PROFILE_PICTURE_SIZE} />
      </div>
      <NameAndStatus fullName={user.fullName} editButton={editButton} />
      <EmailAddress>
        {emailLine}
        {isEmailWaitingForLink && <EmailWaitingForLink pendingEmail={user.pendingEmail} />}
      </EmailAddress>
    </section>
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

function EditButton({ ref, onClick }: { ref: Ref<HTMLButtonElement>; onClick: () => void }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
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

function EmailWaitingForLink({ pendingEmail }: { pendingEmail: string }) {
  return (
    <p role="status" className="text-muted pl-[50px] text-base leading-[1.3]">
      Wir haben dir einen Link an <span className="break-all text-black">{pendingEmail}</span>{" "}
      geschickt. Öffne ihn, um deine neue E-Mail-Adresse zu bestätigen.
    </p>
  );
}
