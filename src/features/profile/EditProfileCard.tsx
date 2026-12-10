import { type Ref, useId } from "react";

import { AccountCircleIcon, LockIcon, MailIcon } from "@/components/icons";
import { PopupTitle } from "@/components/PopupTitle";
import { primaryButton, secondaryButton } from "@/components/styles";
import {
  AvatarCircle,
  AvatarCircleBackdrop,
  AvatarUpload,
  chosenAvatarIdOf,
} from "@/features/avatars";

import type { LoggedInUser } from "./loggedInUserRequests";
import { POPUP_BELOW_PROFILE_MENU, popupVisibility } from "./popup";
import { PROFILE_PICTURE_SIZE } from "./ProfileCard";
import { ProfileField, type ProfileFieldLook } from "./ProfileField";
import { type EditProfileForm, useEditProfileForm } from "./useEditProfileForm";
import { UserPicture } from "./UserPicture";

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

const CURRENT_PASSWORD_FIELD: ProfileFieldLook = {
  label: "Aktuelles Passwort",
  icon: LockIcon,
  type: "password",
  autoComplete: "current-password",
  placeholder: "Passwort eingeben",
};

type EditProfileCardProps = {
  isShown: boolean;
  user: LoggedInUser;
  nameFieldRef: Ref<HTMLInputElement>;
  onClose: () => void;
  onUserChanged: (user: LoggedInUser) => void;
  onSaved: () => void;
};

export function EditProfileCard({
  isShown,
  user,
  nameFieldRef,
  onClose,
  onUserChanged,
  onSaved,
}: EditProfileCardProps) {
  const titleId = useId();
  const form = useEditProfileForm({ isShown, user, onUserChanged, onSaved });

  return (
    <section
      role="dialog"
      aria-labelledby={titleId}
      data-testid="edit-profile-card"
      className={`${POPUP_BELOW_PROFILE_MENU} flex w-[500px] max-w-[calc(100vw-32px)] flex-col items-center gap-[45px] px-6 py-8 sm:p-10 ${popupVisibility(isShown)}`}
    >
      <div inert={form.isChoosingAvatar} className="w-full">
        <PopupTitle title="Dein Profil bearbeiten" titleId={titleId} onClose={onClose} />
      </div>
      <AvatarCircleBackdrop isShown={form.isChoosingAvatar} onClose={form.closeAvatarCircle} />
      <PictureChoice form={form} />
      <form
        inert={form.isChoosingAvatar}
        noValidate
        onSubmit={form.save}
        className="flex w-full flex-col items-center gap-[45px]"
      >
        <ProfileFields form={form} nameFieldRef={nameFieldRef} />
        <EditButtons isSaving={form.isSaving} onCancel={onClose} />
      </form>
    </section>
  );
}

function PictureChoice({ form }: { form: EditProfileForm }) {
  return (
    <AvatarCircle
      size={PROFILE_PICTURE_SIZE}
      chosenId={chosenAvatarIdOf(form.picture)}
      isOpen={form.isChoosingAvatar}
      onOpen={form.openAvatarCircle}
      onChoose={form.chooseAvatar}
      onClose={form.closeAvatarCircle}
    >
      <AvatarUpload
        size={PROFILE_PICTURE_SIZE}
        error={form.fieldErrors.picture}
        onFile={form.pickPicture}
        onError={form.showPictureError}
      >
        <UserPicture picture={form.picture} size={PROFILE_PICTURE_SIZE} />
      </AvatarUpload>
    </AvatarCircle>
  );
}

function ProfileFields({
  form,
  nameFieldRef,
}: {
  form: EditProfileForm;
  nameFieldRef: Ref<HTMLInputElement>;
}) {
  const { typed, fieldErrors, formError, type } = form;

  return (
    <div className="flex w-full flex-col gap-4">
      <ProfileField
        ref={nameFieldRef}
        look={NAME_FIELD}
        value={typed.name}
        error={fieldErrors.name}
        onChange={(text) => type("name", text)}
      />
      <ProfileField
        look={EMAIL_FIELD}
        value={typed.email}
        error={fieldErrors.email}
        onChange={(text) => type("email", text)}
      />
      {form.asksForPassword && (
        <ProfileField
          look={CURRENT_PASSWORD_FIELD}
          value={typed.password}
          error={fieldErrors.password}
          onChange={(text) => type("password", text)}
        />
      )}
      {formError && <FormError message={formError} />}
    </div>
  );
}

function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-center text-sm leading-[19px]">
      {message}
    </p>
  );
}

function EditButtons({ isSaving, onCancel }: { isSaving: boolean; onCancel: () => void }) {
  return (
    <div className="flex gap-8">
      <button type="button" onClick={onCancel} className={secondaryButton}>
        Abbrechen
      </button>
      <button type="submit" disabled={isSaving} className={primaryButton}>
        Speichern
      </button>
    </div>
  );
}
