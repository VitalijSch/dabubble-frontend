import { LogoLockup } from "@/features/brand";
import { ProfileMenu } from "@/features/profile";

export function WorkspaceHeader() {
  return (
    <header className="flex items-center justify-between gap-6 px-4 pt-4 md:px-[34px] md:pt-[25px]">
      <LogoLockup className="max-sm:[&_[data-brand=name]]:hidden" />
      <ProfileMenu />
    </header>
  );
}
