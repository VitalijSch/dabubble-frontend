import Image from "next/image";
import { useState } from "react";

import { PLACEHOLDER_PICTURE, type ProfilePicture } from "./loggedInUserRequests";
import { PULSING_SHAPE } from "./ProfileSkeleton";

const PICTURE_SIZE = 70;
const AVATAR_OVERHANG_IN_DESIGN = 0.0357;
const AVATAR_CIRCLE_SIZE = PICTURE_SIZE * (1 + 2 * AVATAR_OVERHANG_IN_DESIGN);
const AVATAR_FILE_SIZE = 432;
const AVATAR_CIRCLE_SIZE_IN_FILE = 384;
const ZOOMED_AVATAR_SIZE = (AVATAR_CIRCLE_SIZE * AVATAR_FILE_SIZE) / AVATAR_CIRCLE_SIZE_IN_FILE;
const ZOOMED_AVATAR_OVERHANG = (ZOOMED_AVATAR_SIZE - PICTURE_SIZE) / 2;
const ALT_TEXT = "Profilbild";
const LOADING_STATUS = { role: "status", "aria-label": "Profilbild wird geladen" } as const;

type PictureLoading = "loading" | "loaded" | "broken";

type PictureEvents = { onLoad: () => void; onError: () => void };

export function ProfileAvatar({ picture }: { picture: ProfilePicture }) {
  const [loading, setLoading] = useState<PictureLoading>("loading");
  const isLoading = loading === "loading";
  const shownPicture = loading === "broken" ? PLACEHOLDER_PICTURE : picture;
  const circle = isLoading ? PULSING_SHAPE : "bg-white";
  const status = isLoading ? LOADING_STATUS : {};
  const events: PictureEvents = {
    onLoad: () => setLoading("loaded"),
    onError: () => setLoading("broken"),
  };

  return (
    <div {...status} className={`relative size-[70px] shrink-0 rounded-full ${circle}`}>
      <Picture picture={shownPicture} events={events} />
      <OnlineDot />
    </div>
  );
}

function Picture({ picture, events }: { picture: ProfilePicture; events: PictureEvents }) {
  switch (picture.kind) {
    case "uploaded":
      return <UploadedPicture url={picture.url} events={events} />;
    case "built-in":
      return <BuiltInAvatar src={picture.src} events={events} />;
    case "placeholder":
      return <PlaceholderAvatar src={picture.src} events={events} />;
  }
}

function UploadedPicture({ url, events }: { url: string; events: PictureEvents }) {
  return (
    <Image
      src={url}
      alt={ALT_TEXT}
      loading="eager"
      width={PICTURE_SIZE}
      height={PICTURE_SIZE}
      unoptimized
      className="size-[70px] rounded-full object-cover"
      {...events}
    />
  );
}

function BuiltInAvatar({ src, events }: { src: string; events: PictureEvents }) {
  return (
    <Image
      src={src}
      alt={ALT_TEXT}
      loading="eager"
      width={ZOOMED_AVATAR_SIZE}
      height={ZOOMED_AVATAR_SIZE}
      style={{ margin: -ZOOMED_AVATAR_OVERHANG }}
      className="max-w-none"
      {...events}
    />
  );
}

function PlaceholderAvatar({ src, events }: { src: string; events: PictureEvents }) {
  return (
    <Image
      src={src}
      alt={ALT_TEXT}
      loading="eager"
      width={PICTURE_SIZE}
      height={PICTURE_SIZE}
      className="size-[70px]"
      {...events}
    />
  );
}

function OnlineDot() {
  return (
    <span className="bg-online border-surface absolute right-0 bottom-0 size-[16.67px] rounded-full border-2">
      <span className="sr-only">Online</span>
    </span>
  );
}
