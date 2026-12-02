import type { LogOut } from "@/features/auth";

const SHOWN = "visible translate-y-0 scale-100 opacity-100";
const HIDDEN = "invisible -translate-y-2 scale-95 opacity-0";
const MENU_ITEM =
  "hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 flex h-[53px] w-full cursor-pointer items-center justify-center rounded-full text-2xl leading-[33px] font-semibold text-black transition-colors focus-visible:outline-2 disabled:cursor-wait disabled:opacity-50";

type ProfileDropdownProps = { id: string; isOpen: boolean; logOut: LogOut };

export function ProfileDropdown({ id, isOpen, logOut }: ProfileDropdownProps) {
  const visibility = isOpen ? SHOWN : HIDDEN;

  return (
    <div
      id={id}
      data-testid="profile-dropdown"
      className={`absolute top-[calc(100%+16px)] right-0 z-50 flex w-[282px] origin-top-right flex-col gap-[15px] rounded-[30px_0_30px_30px] bg-white p-[30px] shadow-[0_6px_10px_rgba(0,0,0,0.2)] transition-[opacity,scale,translate,visibility] duration-200 ease-out motion-reduce:transition-none md:-right-[15px] ${visibility}`}
    >
      <button type="button" className={MENU_ITEM}>
        Profil
      </button>
      <LogOutItem logOut={logOut} />
    </div>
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
