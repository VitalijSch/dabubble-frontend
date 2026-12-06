import { type AvatarId, builtInAvatarSrc, isAvatarId, PLACEHOLDER_AVATAR_SRC } from "@/lib/avatars";

export type ProfilePicture =
  | { kind: "uploaded"; url: string }
  | { kind: "built-in"; id: AvatarId; src: string }
  | { kind: "placeholder"; src: string };

type BackendPicture = { avatar: string | null; default_avatar: string };

export const PLACEHOLDER_PICTURE: ProfilePicture = {
  kind: "placeholder",
  src: PLACEHOLDER_AVATAR_SRC,
};

export function profilePictureOf({ avatar, default_avatar }: BackendPicture): ProfilePicture {
  if (avatar !== null) return { kind: "uploaded", url: avatar };
  if (isAvatarId(default_avatar)) return builtInPictureOf(default_avatar);
  return PLACEHOLDER_PICTURE;
}

export function builtInPictureOf(id: AvatarId): ProfilePicture {
  return { kind: "built-in", id, src: builtInAvatarSrc(id) };
}

export function chosenAvatarIdOf(picture: ProfilePicture): AvatarId | undefined {
  return picture.kind === "built-in" ? picture.id : undefined;
}
