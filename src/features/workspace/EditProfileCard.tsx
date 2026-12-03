import { type Ref, useId } from "react";

import { primaryButton, secondaryButton } from "@/features/auth";

import { AvatarPicture } from "./AvatarPicture";
import { AccountCircleIcon, MailIcon } from "./icons";
import type { LoggedInUser } from "./loggedInUserRequests";
import { POPUP_BELOW_PROFILE_MENU, popupVisibility } from "./popup";
import { PopupTitle } from "./PopupTitle";
import { PROFILE_PICTURE_SIZE } from "./ProfileCard";
import { ProfileField, type ProfileFieldLook } from "./ProfileField";
import { useValueStartingFreshWhenShown } from "./useValueStartingFreshWhenShown";

const NAME_FIELD: ProfileFieldLook = {
  label: "Vollständiger Name",
  icon: AccountCircleIcon,
  type: "text",
  autoComplete: "name",
  placeholder: "Name eingeben",
};

const EMAIL_FIELD: ProfileFieldLook = {
  label: "E-Mail-Adresse",
  icon: MailIcon,
  type: "email",
  autoComplete: "email",
  placeholder: "beispielname@email.com",
};

type EditProfileCardProps = {
  isShown: boolean;
  user: LoggedInUser;
  nameFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
};

export function EditProfileCard({ isShown, user, nameFieldRef, onClose }: EditProfileCardProps) {
  const titleId = useId();
  const [name, setName] = useValueStartingFreshWhenShown(isShown, user.fullName);
  const [email, setEmail] = useValueStartingFreshWhenShown(isShown, user.email);

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      data-testid="edit-profile-card"
      className={`${POPUP_BELOW_PROFILE_MENU} flex w-[500px] max-w-[calc(100vw-32px)] flex-col items-center gap-[45px] px-6 py-8 sm:p-10 ${popupVisibility(isShown)}`}
    >
      <PopupTitle title="Dein Profil bearbeiten" titleId={titleId} onClose={onClose} />
      <AvatarPicture picture={user.picture} size={PROFILE_PICTURE_SIZE} />
      <div className="flex w-full flex-col gap-4">
        <ProfileField ref={nameFieldRef} look={NAME_FIELD} value={name} onChange={setName} />
        <ProfileField look={EMAIL_FIELD} value={email} onChange={setEmail} />
      </div>
      <EditButtons onCancel={onClose} />
    </section>
  );
}

function EditButtons({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex gap-8">
      <button type="button" onClick={onCancel} className={secondaryButton}>
        Abbrechen
      </button>
      <button type="button" className={primaryButton}>
        Speichern
      </button>
    </div>
  );
}
