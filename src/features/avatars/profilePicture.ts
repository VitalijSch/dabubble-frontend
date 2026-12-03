import { type AvatarId, builtInAvatarSrc, PLACEHOLDER_AVATAR_SRC } from "@/lib/avatars";

export type ProfilePicture =
  | { kind: "uploaded"; url: string }
  | { kind: "built-in"; id: AvatarId; src: string }
  | { kind: "placeholder"; src: string };

export const PLACEHOLDER_PICTURE: ProfilePicture = {
  kind: "placeholder",
  src: PLACEHOLDER_AVATAR_SRC,
};

export function builtInPictureOf(id: AvatarId): ProfilePicture {
  return { kind: "built-in", id, src: builtInAvatarSrc(id) };
}

export function chosenAvatarIdOf(picture: ProfilePicture): AvatarId | undefined {
  return picture.kind === "built-in" ? picture.id : undefined;
}
