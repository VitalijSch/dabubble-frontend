import { LogoLockup } from "@/features/brand";

import { HeaderInvitationsMenu } from "./HeaderInvitationsMenu";
import { HeaderProfileMenu } from "./HeaderProfileMenu";

export function WorkspaceHeader() {
  return (
    <header className="flex items-center justify-between gap-6 px-4 pt-4 md:px-[34px] md:pt-[25px]">
      <LogoLockup className="max-sm:[&_[data-brand=name]]:hidden" />
      <div className="flex items-center gap-5 md:gap-[30px]">
        <HeaderInvitationsMenu />
        <HeaderProfileMenu />
      </div>
    </header>
  );
}
