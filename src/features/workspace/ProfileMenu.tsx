import { ArrowDownIcon } from "./ArrowDownIcon";
import { ProfilePicture } from "./ProfilePicture";

const FULL_NAME = "Frederik Beck";
const AVATAR_SRC = "/avatars/avatar_1.png";

export function ProfileMenu() {
  return (
    <div data-testid="profile-menu" className="flex items-center gap-5">
      <p className="text-[32px] leading-[44px] font-bold text-black max-md:hidden">{FULL_NAME}</p>
      <ProfilePicture src={AVATAR_SRC} />
      <ArrowDownIcon className="size-[30px] shrink-0 text-black" />
    </div>
  );
}
