import type { ReactNode } from "react";

import { AvatarPicture, type ProfilePicture } from "@/features/avatars";

const AVATAR_OVERHANG_IN_DESIGN = 0.0357;

export function UserPicture({
  picture,
  size,
  children,
}: {
  picture: ProfilePicture;
  size: number;
  children?: ReactNode;
}) {
  return (
    <AvatarPicture
      picture={picture}
      size={size}
      alt="Profilbild"
      overhang={AVATAR_OVERHANG_IN_DESIGN}
    >
      {children}
    </AvatarPicture>
  );
}
