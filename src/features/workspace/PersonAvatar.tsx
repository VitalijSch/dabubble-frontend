import { AvatarPicture, builtInPictureOf } from "@/features/avatars";
import type { AvatarId } from "@/lib/avatars";

const AVATAR_SIZE = 50;

export function PersonAvatar({ avatar, isOnline }: { avatar: AvatarId; isOnline: boolean }) {
  return (
    <AvatarPicture picture={builtInPictureOf(avatar)} size={AVATAR_SIZE} alt="">
      <PresenceDot isOnline={isOnline} />
    </AvatarPicture>
  );
}

function PresenceDot({ isOnline }: { isOnline: boolean }) {
  const presence = isOnline
    ? { label: "Online", color: "bg-online" }
    : { label: "Offline", color: "bg-muted" };

  return (
    <span
      role="img"
      aria-label={presence.label}
      className={`absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white ${presence.color}`}
    />
  );
}
