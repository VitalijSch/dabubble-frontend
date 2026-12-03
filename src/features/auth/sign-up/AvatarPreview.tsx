import {
  AvatarPicture,
  builtInPictureOf,
  PLACEHOLDER_PICTURE,
  type ProfilePicture,
} from "@/features/avatars";

import type { AvatarChoice } from "./avatars";

export const PREVIEW_SIZE = 168;

type Preview = { picture: ProfilePicture; alt: string };

const NOTHING_CHOSEN: Preview = { picture: PLACEHOLDER_PICTURE, alt: "Noch kein Avatar gewählt" };

export function AvatarPreview({ choice }: { choice: AvatarChoice | undefined }) {
  const { picture, alt } = previewOf(choice);
  return <AvatarPicture picture={picture} size={PREVIEW_SIZE} alt={alt} />;
}

function previewOf(choice: AvatarChoice | undefined): Preview {
  if (choice === undefined) return NOTHING_CHOSEN;
  switch (choice.kind) {
    case "upload":
      return { picture: { kind: "uploaded", url: choice.previewUrl }, alt: "Hochgeladenes Bild" };
    case "built-in":
      return { picture: builtInPictureOf(choice.id), alt: "Gewählter Avatar" };
  }
}
