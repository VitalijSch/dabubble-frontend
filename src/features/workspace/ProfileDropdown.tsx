import type { Ref } from "react";

import type { LogOut } from "@/features/auth";

import { POPUP_BELOW_PROFILE_MENU, popupVisibility } from "./popup";

const MENU_ITEM =
  "hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 flex h-[53px] w-full cursor-pointer items-center justify-center rounded-full text-2xl leading-[33px] font-semibold text-black transition-colors focus-visible:outline-2 disabled:cursor-wait disabled:opacity-50";

type ProfileItem = { isAvailable: boolean; onClick: () => void };

type ProfileDropdownProps = {
  id: string;
  isOpen: boolean;
  profileItemRef: Ref<HTMLButtonElement>;
  profileItem: ProfileItem;
  logOut: LogOut;
};

export function ProfileDropdown({
  id,
  isOpen,
  profileItemRef,
  profileItem,
  logOut,
}: ProfileDropdownProps) {
  return (
    <div
      id={id}
      data-testid="profile-dropdown"
      className={`${POPUP_BELOW_PROFILE_MENU} flex w-[282px] flex-col gap-[15px] p-[30px] ${popupVisibility(isOpen)}`}
    >
      <ProfileMenuItem ref={profileItemRef} item={profileItem} />
      <LogOutItem logOut={logOut} />
    </div>
  );
}

function ProfileMenuItem({ ref, item }: { ref: Ref<HTMLButtonElement>; item: ProfileItem }) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={!item.isAvailable}
      onClick={item.onClick}
      className={MENU_ITEM}
    >
      Profil
    </button>
  );
}

function LogOutItem({ logOut }: { logOut: LogOut }) {
  const isLoggingOut = logOut.state.kind === "pending";

  return (
    <>
      <button type="button" disabled={isLoggingOut} onClick={logOut.start} className={MENU_ITEM}>
        Log out
      </button>
      {logOut.state.kind === "failed" && <LogOutFailure message={logOut.state.message} />}
    </>
  );
}

function LogOutFailure({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error text-center text-sm">
      {message}
    </p>
  );
}
