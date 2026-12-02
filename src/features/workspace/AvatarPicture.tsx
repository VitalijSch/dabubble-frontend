import Image from "next/image";
import { type ReactNode, type SyntheticEvent, useState } from "react";

import { PLACEHOLDER_PICTURE, type ProfilePicture } from "./loggedInUserRequests";
import { loadingAfterLoad, type PictureLoading } from "./pictureLoading";
import { PULSING_SHAPE } from "./ProfileSkeleton";

const AVATAR_OVERHANG_IN_DESIGN = 0.0357;
const AVATAR_FILE_SIZE = 432;
const AVATAR_CIRCLE_SIZE_IN_FILE = 384;
const ALT_TEXT = "Profilbild";
const LOADING_STATUS = { role: "status", "aria-label": "Profilbild wird geladen" } as const;

type PictureEvents = {
  onLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
  onError: () => void;
};

type SizedPicture = { size: number; events: PictureEvents };

export function AvatarPicture({
  picture,
  size,
  children,
}: {
  picture: ProfilePicture;
  size: number;
  children?: ReactNode;
}) {
  const [loading, setLoading] = useState<PictureLoading>("loading");
  const isLoading = loading === "loading";
  const shownPicture = loading === "broken" ? PLACEHOLDER_PICTURE : picture;
  const circle = isLoading ? PULSING_SHAPE : "bg-white";
  const status = isLoading ? LOADING_STATUS : {};
  const events: PictureEvents = {
    onLoad: (event) => {
      const { naturalWidth } = event.currentTarget;
      setLoading((current) => loadingAfterLoad(current, naturalWidth));
    },
    onError: () => setLoading("broken"),
  };

  return (
    <div
      {...status}
      style={{ width: size, height: size }}
      className={`relative shrink-0 rounded-full ${circle}`}
    >
      <Picture picture={shownPicture} size={size} events={events} />
      {children}
    </div>
  );
}

function Picture({ picture, size, events }: SizedPicture & { picture: ProfilePicture }) {
  switch (picture.kind) {
    case "uploaded":
      return <UploadedPicture url={picture.url} size={size} events={events} />;
    case "built-in":
      return <BuiltInAvatar src={picture.src} size={size} events={events} />;
    case "placeholder":
      return <PlaceholderAvatar src={picture.src} size={size} events={events} />;
  }
}

function UploadedPicture({ url, size, events }: SizedPicture & { url: string }) {
  return (
    <Image
      src={url}
      alt={ALT_TEXT}
      loading="eager"
      width={size}
      height={size}
      unoptimized
      style={{ width: size, height: size }}
      className="rounded-full object-cover"
      {...events}
    />
  );
}

function BuiltInAvatar({ src, size, events }: SizedPicture & { src: string }) {
  const zoomedSize = zoomedAvatarSizeFor(size);
  const overhang = (zoomedSize - size) / 2;

  return (
    <Image
      src={src}
      alt={ALT_TEXT}
      loading="eager"
      width={zoomedSize}
      height={zoomedSize}
      style={{ margin: -overhang }}
      className="max-w-none"
      {...events}
    />
  );
}

function zoomedAvatarSizeFor(size: number) {
  const circleSize = size * (1 + 2 * AVATAR_OVERHANG_IN_DESIGN);
  return (circleSize * AVATAR_FILE_SIZE) / AVATAR_CIRCLE_SIZE_IN_FILE;
}

function PlaceholderAvatar({ src, size, events }: SizedPicture & { src: string }) {
  return (
    <Image
      src={src}
      alt={ALT_TEXT}
      loading="eager"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      {...events}
    />
  );
}
