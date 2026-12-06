"use client";

import { useId } from "react";

import { useLogOut } from "@/features/auth";
import { PLACEHOLDER_PICTURE } from "@/features/avatars";
import { NO_CONNECTION_NOTICE, RECONNECTING_NOTICE } from "@/lib/tryAgain";

import { DimmedPage } from "./DimmedPage";
import { EditProfileCard } from "./EditProfileCard";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileCard } from "./ProfileCard";
import { ProfileDropdown } from "./ProfileDropdown";
import { ProfileMenuButton } from "./ProfileMenuButton";
import { ProfileSkeleton } from "./ProfileSkeleton";
import type { LoggedInUser } from "./loggedInUserRequests";
import { useLeaveAppWhenLoggedOut } from "./useLeaveAppWhenLoggedOut";
import { type LoggedInUserState, useLoggedInUser } from "./useLoggedInUser";
import { useProfileMenuView } from "./useProfileMenuView";

const PROFILE_MESSAGE = "max-w-[200px] text-sm max-md:max-w-24 max-md:text-xs";

type ProfileMenuProps = { onProfileChanged: () => void };

export function ProfileMenu({ onProfileChanged }: ProfileMenuProps) {
  const { state, showChangedUser } = useLoggedInUser();
  useLeaveAppWhenLoggedOut(state.kind === "loggedOut");
  const {
    view,
    arrowRef,
    profileItemRef,
    closeButtonRef,
    editButtonRef,
    nameFieldRef,
    clickArrow,
    chooseProfile,
    chooseEdit,
    finishEditing,
    dismiss,
  } = useProfileMenuView();
  const dropdownId = useId();
  const logOut = useLogOut();
  const isAnythingOpen = view !== "closed";
  function showSavedUser(user: LoggedInUser) {
    showChangedUser(user);
    onProfileChanged();
  }
  const profileItem = {
    isAvailable: state.kind === "loaded",
    onClick: chooseProfile,
  };

  return (
    <div className="relative">
      <div data-testid="profile-menu" className="flex items-center gap-5">
        <Profile state={state} />
        <ProfileMenuButton
          ref={arrowRef}
          isOpen={isAnythingOpen}
          dropdownId={dropdownId}
          onClick={clickArrow}
        />
      </div>
      <DimmedPage isShown={isAnythingOpen} onClick={dismiss} />
      <ProfileDropdown
        id={dropdownId}
        isOpen={view === "dropdown"}
        profileItemRef={profileItemRef}
        profileItem={profileItem}
        logOut={logOut}
      />
      {state.kind === "loaded" && (
        <>
          <ProfileCard
            isShown={view === "profile"}
            user={state.user}
            closeButtonRef={closeButtonRef}
            editButtonRef={editButtonRef}
            onClose={dismiss}
            onEdit={chooseEdit}
          />
          <EditProfileCard
            isShown={view === "editProfile"}
            user={state.user}
            nameFieldRef={nameFieldRef}
            onClose={dismiss}
            onUserChanged={showSavedUser}
            onSaved={finishEditing}
          />
        </>
      )}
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
    case "reconnecting":
      return <ProfileWithNotice message={RECONNECTING_NOTICE} />;
    case "noConnection":
      return <ProfileWithNotice message={NO_CONNECTION_NOTICE} />;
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

function ProfileWithNotice({ message }: { message: string }) {
  return (
    <>
      <p role="status" className={`text-muted ${PROFILE_MESSAGE}`}>
        {message}
      </p>
      <ProfileAvatar picture={PLACEHOLDER_PICTURE} />
    </>
  );
}

function ProfileError({ message }: { message: string }) {
  return (
    <p role="alert" className={`text-error ${PROFILE_MESSAGE}`}>
      {message}
    </p>
  );
}
