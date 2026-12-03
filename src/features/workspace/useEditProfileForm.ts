import { type FormEvent, useTransition } from "react";

import { hasErrors } from "@/features/auth";
import { type ProfilePicture, useReleasePreviewMemoryWhenReplaced } from "@/features/avatars";
import { api } from "@/lib/api";

import type { LoggedInUser } from "./loggedInUserRequests";
import { type ProfileSaving, saveProfileChanges } from "./profileChangeRequests";
import {
  asksForPassword,
  changesOf,
  checkTypedProfile,
  type PickedPicture,
  pictureChangeOf,
  type ProfileChanges,
  type ProfileErrors,
  type ProfileInput,
  type TypedProfile,
} from "./profileChecks";
import { useValueStartingFreshWhenShown } from "./useValueStartingFreshWhenShown";

type EditForm = {
  typed: TypedProfile;
  picked?: PickedPicture;
  fieldErrors: ProfileErrors;
  formError?: string;
};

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
  const [isSaving, startTransition] = useTransition();
  useReleasePreviewMemoryWhenReplaced(form.picked?.previewUrl);

  function type(input: ProfileInput, text: string) {
    setForm((current) => formAfterTyping(current, input, text));
  }

  function pickPicture(file: File) {
    const picked = { file, previewUrl: URL.createObjectURL(file) };
    setForm((current) => formAfterPicking(current, picked));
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
    else sendChanges({ ...changesOf(user, form.typed), ...pictureChangeOf(form.picked) });
  }

  function sendChanges(changes: ProfileChanges) {
    startTransition(async () => {
      const saving = await saveProfileChanges(api, user, changes);
      startTransition(() => showSaving(saving));
    });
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
    picture: pictureShownOf(user, form.picked),
    isSaving,
    asksForPassword: asksForPassword(user, form.typed.email),
    type,
    pickPicture,
    showPictureError,
    save,
  };
}

function freshFormOf(user: LoggedInUser): EditForm {
  return { typed: { name: user.fullName, email: user.email, password: "" }, fieldErrors: {} };
}

function formAfterTyping(form: EditForm, input: ProfileInput, text: string): EditForm {
  const fieldErrors = { ...form.fieldErrors };
  delete fieldErrors[input];
  return { ...form, typed: { ...form.typed, [input]: text }, fieldErrors };
}

function formAfterPicking(form: EditForm, picked: PickedPicture): EditForm {
  const fieldErrors = { ...form.fieldErrors };
  delete fieldErrors.picture;
  return { ...form, picked, fieldErrors, formError: undefined };
}

function pictureShownOf(user: LoggedInUser, picked: PickedPicture | undefined): ProfilePicture {
  return picked ? { kind: "uploaded", url: picked.previewUrl } : user.picture;
}
