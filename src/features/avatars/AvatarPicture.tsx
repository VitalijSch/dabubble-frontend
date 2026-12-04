"use client";

import Image from "next/image";
import { type ReactNode, type SyntheticEvent, useState } from "react";

import { PULSING_SHAPE } from "@/lib/skeleton";

import { loadingAfterLoad, type PictureLoading } from "./pictureLoading";
import { PLACEHOLDER_PICTURE, type ProfilePicture } from "./profilePicture";

const NO_OVERHANG = 0;
const AVATAR_FILE_SIZE = 432;
const AVATAR_CIRCLE_SIZE_IN_FILE = 384;
const LOADING_STATUS = { role: "status", "aria-label": "Profilbild wird geladen" } as const;

type PictureEvents = {
  onLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
  onError: () => void;
};

type ShownPicture = { size: number; alt: string; events: PictureEvents };

type AvatarPictureProps = {
  picture: ProfilePicture;
  size: number;
  alt: string;
  overhang?: number;
  children?: ReactNode;
};

export function AvatarPicture(props: AvatarPictureProps) {
  return <LoadingAvatarPicture key={addressOf(props.picture)} {...props} />;
}

function addressOf(picture: ProfilePicture): string {
  return picture.kind === "uploaded" ? picture.url : picture.src;
}

function LoadingAvatarPicture({
  picture,
  size,
  alt,
  overhang = NO_OVERHANG,
  children,
}: AvatarPictureProps) {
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
      <Picture picture={shownPicture} overhang={overhang} shown={{ size, alt, events }} />
      {children}
    </div>
  );
}

function Picture({
  picture,
  overhang,
  shown,
}: {
  picture: ProfilePicture;
  overhang: number;
  shown: ShownPicture;
}) {
  switch (picture.kind) {
    case "uploaded":
      return <UploadedPicture url={picture.url} shown={shown} />;
    case "built-in":
      return <BuiltInAvatar src={picture.src} overhang={overhang} shown={shown} />;
    case "placeholder":
      return <PlaceholderAvatar src={picture.src} shown={shown} />;
  }
}

function UploadedPicture({ url, shown }: { url: string; shown: ShownPicture }) {
  const { size, alt, events } = shown;
  return (
    <Image
      src={url}
      alt={alt}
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

function BuiltInAvatar({
  src,
  overhang,
  shown,
}: {
  src: string;
  overhang: number;
  shown: ShownPicture;
}) {
  const { size, alt, events } = shown;
  const zoomedSize = zoomedAvatarSizeFor(size, overhang);
  const margin = (zoomedSize - size) / 2;

  return (
    <Image
      src={src}
      alt={alt}
      loading="eager"
      width={zoomedSize}
      height={zoomedSize}
      style={{ margin: -margin }}
      className="max-w-none"
      {...events}
    />
  );
}

function zoomedAvatarSizeFor(size: number, overhang: number) {
  const circleSize = size * (1 + 2 * overhang);
  return (circleSize * AVATAR_FILE_SIZE) / AVATAR_CIRCLE_SIZE_IN_FILE;
}

function PlaceholderAvatar({ src, shown }: { src: string; shown: ShownPicture }) {
  const { size, alt, events } = shown;
  return (
    <Image
      src={src}
      alt={alt}
      loading="eager"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      {...events}
    />
  );
}
