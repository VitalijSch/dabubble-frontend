import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";

import {
  type AvatarChoice,
  builtInPictureOf,
  previewUrlOf,
  type ProfilePicture,
  useReleasePreviewMemoryWhenReplaced,
} from "@/features/avatars";
import { api } from "@/lib/api";
import type { AvatarId } from "@/lib/avatars";
import { hasErrors } from "@/lib/fieldChecks";

import type { LoggedInUser } from "./loggedInUserRequests";
import { type ProfileSaving, saveProfileChanges } from "./profileChangeRequests";
import {
  asksForPassword,
  changesOf,
  checkTypedProfile,
  pictureChangeOf,
  type ProfileChanges,
  type ProfileErrors,
  type ProfileInput,
  type TypedProfile,
} from "./profileChecks";
import { useValueStartingFreshWhenShown } from "./useValueStartingFreshWhenShown";

type EditForm = {
  typed: TypedProfile;
  picked?: AvatarChoice;
  isChoosingAvatar: boolean;
  fieldErrors: ProfileErrors;
  formError?: string;
};

type ProfileChangesOfUser = { user: LoggedInUser; changes: ProfileChanges };

type EditProfileFormOptions = {
  isShown: boolean;
  user: LoggedInUser;
  onUserChanged: (user: LoggedInUser) => void;
  onSaved: () => void;
};

export type EditProfileForm = ReturnType<typeof useEditProfileForm>;

export function useEditProfileForm({
  isShown,
  user,
  onUserChanged,
  onSaved,
}: EditProfileFormOptions) {
  const [form, setForm] = useValueStartingFreshWhenShown(isShown, freshFormOf(user));
  const profileSaving = useMutation({
    mutationFn: ({ user, changes }: ProfileChangesOfUser) => saveProfileChanges(api, user, changes),
  });
  const isSaving = profileSaving.isPending;
  useReleasePreviewMemoryWhenReplaced(previewUrlOf(form.picked));

  function type(input: ProfileInput, text: string) {
    setForm((current) => formAfterTyping(current, input, text));
  }

  function pickPicture(file: File) {
    const picked: AvatarChoice = { kind: "upload", file, previewUrl: URL.createObjectURL(file) };
    setForm((current) => formAfterPicking(current, picked));
  }

  function openAvatarCircle() {
    setForm((current) => ({ ...current, isChoosingAvatar: true }));
  }

  function closeAvatarCircle() {
    setForm((current) => ({ ...current, isChoosingAvatar: false }));
  }

  function chooseAvatar(id: AvatarId) {
    setForm((current) => formAfterPicking(current, { kind: "built-in", id }));
  }

  function showPictureError(message: string) {
    setForm((current) => ({
      ...current,
      fieldErrors: { ...current.fieldErrors, picture: message },
    }));
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const fieldErrors = checkTypedProfile(user, form.typed);
    if (hasErrors(fieldErrors)) showErrors(fieldErrors);
    else sendChanges({ ...changesOf(user, form.typed), ...pictureChangeOf(user, form.picked) });
  }

  function sendChanges(changes: ProfileChanges) {
    profileSaving.mutate({ user, changes }, { onSuccess: showSaving });
  }

  function showSaving(saving: ProfileSaving) {
    onUserChanged(saving.user);
    if (saving.kind === "saved") onSaved();
    else showErrors(saving.fieldErrors, saving.formError);
  }

  function showErrors(fieldErrors: ProfileErrors, formError?: string) {
    setForm((current) => ({ ...current, fieldErrors, formError }));
  }

  return {
    ...form,
    isChoosingAvatar: isShown && form.isChoosingAvatar,
    picture: pictureShownOf(user, form.picked),
    isSaving,
    asksForPassword: asksForPassword(user, form.typed.email),
    type,
    pickPicture,
    openAvatarCircle,
    closeAvatarCircle,
    chooseAvatar,
    showPictureError,
    save,
  };
}

function freshFormOf(user: LoggedInUser): EditForm {
  return {
    typed: { name: user.fullName, email: user.email, password: "" },
    isChoosingAvatar: false,
    fieldErrors: {},
  };
}

function formAfterTyping(form: EditForm, input: ProfileInput, text: string): EditForm {
  const fieldErrors = { ...form.fieldErrors };
  delete fieldErrors[input];
  return { ...form, typed: { ...form.typed, [input]: text }, fieldErrors };
}

function formAfterPicking(form: EditForm, picked: AvatarChoice): EditForm {
  const fieldErrors = { ...form.fieldErrors };
  delete fieldErrors.picture;
  return { ...form, picked, isChoosingAvatar: false, fieldErrors, formError: undefined };
}

function pictureShownOf(user: LoggedInUser, picked: AvatarChoice | undefined): ProfilePicture {
  if (picked === undefined) return user.picture;
  if (picked.kind === "upload") return { kind: "uploaded", url: picked.previewUrl };
  return builtInPictureOf(picked.id);
}
