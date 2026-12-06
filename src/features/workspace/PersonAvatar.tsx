import { AvatarPicture, type ProfilePicture } from "@/features/avatars";

const AVATAR_SIZE = 50;

export function PersonAvatar({
  picture,
  isOnline,
}: {
  picture: ProfilePicture;
  isOnline: boolean;
}) {
  return (
    <AvatarPicture picture={picture} size={AVATAR_SIZE} alt="">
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
