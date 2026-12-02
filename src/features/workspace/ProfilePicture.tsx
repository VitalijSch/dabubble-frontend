import Image from "next/image";

const PICTURE_SIZE = 70;
const AVATAR_OVERHANG_IN_DESIGN = 0.0357;
const AVATAR_CIRCLE_SIZE = PICTURE_SIZE * (1 + 2 * AVATAR_OVERHANG_IN_DESIGN);
const AVATAR_FILE_SIZE = 432;
const AVATAR_CIRCLE_SIZE_IN_FILE = 384;
const ZOOMED_AVATAR_SIZE = (AVATAR_CIRCLE_SIZE * AVATAR_FILE_SIZE) / AVATAR_CIRCLE_SIZE_IN_FILE;
const ZOOMED_AVATAR_OVERHANG = (ZOOMED_AVATAR_SIZE - PICTURE_SIZE) / 2;

export function ProfilePicture({ src }: { src: string }) {
  return (
    <div className="relative size-[70px] shrink-0 rounded-full bg-white">
      <Image
        src={src}
        alt="Profilbild"
        width={ZOOMED_AVATAR_SIZE}
        height={ZOOMED_AVATAR_SIZE}
        style={{ margin: -ZOOMED_AVATAR_OVERHANG }}
        className="max-w-none"
      />
      <OnlineDot />
    </div>
  );
}

function OnlineDot() {
  return (
    <span className="bg-online border-surface absolute right-0 bottom-0 size-[16.67px] rounded-full border-2">
      <span className="sr-only">Online</span>
    </span>
  );
}
