import type { ProfilePicture } from "@/features/avatars";

import { UserPicture } from "./UserPicture";

const PICTURE_SIZE = 70;

export function ProfileAvatar({ picture }: { picture: ProfilePicture }) {
  return (
    <UserPicture picture={picture} size={PICTURE_SIZE}>
      <OnlineDot />
    </UserPicture>
  );
}

function OnlineDot() {
  return (
    <span className="bg-online border-surface absolute right-0 bottom-0 size-[16.67px] rounded-full border-2">
      <span className="sr-only">Online</span>
    </span>
  );
}
