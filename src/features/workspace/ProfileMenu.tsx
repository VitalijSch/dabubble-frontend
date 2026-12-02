"use client";

import { useId } from "react";

import { useLogOut } from "@/features/auth";

import { DimmedPage } from "./DimmedPage";
import { PLACEHOLDER_PICTURE } from "./loggedInUserRequests";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileDropdown } from "./ProfileDropdown";
import { ProfileMenuButton } from "./ProfileMenuButton";
import { ProfileSkeleton } from "./ProfileSkeleton";
import { useLeaveAppWhenLoggedOut } from "./useLeaveAppWhenLoggedOut";
import { type LoggedInUserState, useLoggedInUser } from "./useLoggedInUser";
import { useProfileDropdown } from "./useProfileDropdown";

export function ProfileMenu() {
  const state = useLoggedInUser();
  useLeaveAppWhenLoggedOut(state.kind === "loggedOut");
  const { isOpen, buttonRef, toggle, close } = useProfileDropdown();
  const dropdownId = useId();
  const logOut = useLogOut();

  return (
    <div data-testid="profile-menu" className="relative flex items-center gap-5">
      <Profile state={state} />
      <ProfileMenuButton ref={buttonRef} isOpen={isOpen} dropdownId={dropdownId} onClick={toggle} />
      <DimmedPage isShown={isOpen} onClick={close} />
      <ProfileDropdown id={dropdownId} isOpen={isOpen} logOut={logOut} />
    </div>
  );
}

function Profile({ state }: { state: LoggedInUserState }) {
  switch (state.kind) {
    case "loaded":
      return (
        <>
          <ProfileName fullName={state.user.fullName} />
          <ProfileAvatar picture={state.user.picture} />
        </>
      );
    case "failed":
      return (
        <>
          <ProfileError message={state.message} />
          <ProfileAvatar picture={PLACEHOLDER_PICTURE} />
        </>
      );
    case "loading":
    case "loggedOut":
      return <ProfileSkeleton />;
  }
}

function ProfileName({ fullName }: { fullName: string }) {
  return (
    <p className="text-[32px] leading-[44px] font-bold text-black max-md:hidden">{fullName}</p>
  );
}

function ProfileError({ message }: { message: string }) {
  return (
    <p role="alert" className="text-error max-w-[200px] text-sm max-md:max-w-24 max-md:text-xs">
      {message}
    </p>
  );
}
