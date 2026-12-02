"use client";

import { ArrowDownIcon } from "./ArrowDownIcon";
import { PLACEHOLDER_PICTURE } from "./loggedInUserRequests";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileSkeleton } from "./ProfileSkeleton";
import { useLeaveAppWhenLoggedOut } from "./useLeaveAppWhenLoggedOut";
import { type LoggedInUserState, useLoggedInUser } from "./useLoggedInUser";

export function ProfileMenu() {
  const state = useLoggedInUser();
  useLeaveAppWhenLoggedOut(state.kind === "loggedOut");

  return (
    <div data-testid="profile-menu" className="flex items-center gap-5">
      <Profile state={state} />
      <ArrowDownIcon className="size-[30px] shrink-0 text-black" />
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
