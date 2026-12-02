"use client";

import { type FormEvent, useCallback, useEffect, useState, useTransition } from "react";

import { api } from "@/lib/api";
import type { AvatarId } from "@/lib/avatars";
import { useWhenPageHidden } from "@/lib/pageHidden";

import { AvatarList } from "./AvatarList";
import { AvatarPreview } from "./AvatarPreview";
import type { AvatarChoice } from "./avatars";
import { AvatarUpload } from "./AvatarUpload";
import { FormMessage } from "../form/FormMessage";
import { NextStepButton } from "../form/NextStepButton";
import type { SignUpDetails } from "./signUpChecks";
import { type AvatarFields, type CreateAccountResult, createAccount } from "./signUpRequests";

export function AvatarPicker({
  details,
  onCreated,
}: {
  details: SignUpDetails;
  onCreated: (verificationEmailSentTo: string) => void;
}) {
  const [choice, setChoice] = useState<AvatarChoice>();
  const [uploadError, setUploadError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [isCreatingAccount, startTransition] = useTransition();
  useReleasePreviewMemoryWhenReplaced(previewUrlOf(choice));
  const forgetMessages = useCallback(() => {
    setUploadError(undefined);
    setFormError(undefined);
  }, []);
  useWhenPageHidden(forgetMessages);

  function choose(next: AvatarChoice) {
    setUploadError(undefined);
    setFormError(undefined);
    setChoice(next);
  }

  function chooseUpload(file: File) {
    choose({ kind: "upload", file, previewUrl: URL.createObjectURL(file) });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!choice || isCreatingAccount) return;
    const avatar = toAvatarFields(choice);
    startTransition(async () => {
      const result = await createAccount(api, details, avatar);
      startTransition(() => showOutcome(result));
    });
  }

  function showOutcome(result: CreateAccountResult) {
    if (result.ok) {
      onCreated(result.verificationEmailSentTo);
      return;
    }
    setUploadError(result.avatarError);
    setFormError(result.formError);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="mx-auto mt-14 flex max-w-[472px] flex-col items-center gap-8">
        <AvatarUpload error={uploadError} onError={setUploadError} onFile={chooseUpload}>
          <AvatarPreview choice={choice} />
        </AvatarUpload>

        <div className="flex w-full flex-col gap-2">
          <p className="text-center text-[32px] leading-[44px] font-bold break-words">
            {details.full_name}
          </p>
          <AvatarList
            chosenId={chosenAvatarIdOf(choice)}
            onChoose={(id) => choose({ kind: "built-in", id })}
          />
        </div>
      </div>

      <FormMessage spacing="my-[11px]">{formError}</FormMessage>

      <NextStepButton isDisabled={!choice || isCreatingAccount} />
    </form>
  );
}

function previewUrlOf(choice: AvatarChoice | undefined): string | undefined {
  return choice?.kind === "upload" ? choice.previewUrl : undefined;
}

function chosenAvatarIdOf(choice: AvatarChoice | undefined): AvatarId | undefined {
  return choice?.kind === "built-in" ? choice.id : undefined;
}

function toAvatarFields(choice: AvatarChoice): AvatarFields {
  return choice.kind === "upload" ? { avatar: choice.file } : { default_avatar: choice.id };
}

function useReleasePreviewMemoryWhenReplaced(previewUrl: string | undefined) {
  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
}
