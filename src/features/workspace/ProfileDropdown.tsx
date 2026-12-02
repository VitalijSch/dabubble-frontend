const SHOWN = "visible translate-y-0 scale-100 opacity-100";
const HIDDEN = "invisible -translate-y-2 scale-95 opacity-0";
const MENU_ITEM =
  "hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 flex h-[53px] w-full cursor-pointer items-center justify-center rounded-full text-2xl leading-[33px] font-semibold text-black transition-colors focus-visible:outline-2";

export function ProfileDropdown({ id, isOpen }: { id: string; isOpen: boolean }) {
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
      <button type="button" className={MENU_ITEM}>
        Log out
      </button>
    </div>
  );
}
