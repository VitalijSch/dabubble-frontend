import { LeftPanelCloseIcon, LeftPanelOpenIcon } from "@/components/icons";

const TAB_WHEN_MENU_OPEN = { label: "Workspace-Menü schließen", Icon: LeftPanelCloseIcon };
const TAB_WHEN_MENU_CLOSED = { label: "Workspace-Menü öffnen", Icon: LeftPanelOpenIcon };

type WorkspaceMenuTabProps = { isMenuOpen: boolean; menuId: string; onClick: () => void };

export function WorkspaceMenuTab({ isMenuOpen, menuId, onClick }: WorkspaceMenuTabProps) {
  const { label, Icon } = isMenuOpen ? TAB_WHEN_MENU_OPEN : TAB_WHEN_MENU_CLOSED;

  return (
    <button
      type="button"
      aria-expanded={isMenuOpen}
      aria-controls={menuId}
      onClick={onClick}
      className="hover:text-purple-1 focus-visible:outline-purple-1 fixed top-[calc(50%+41px)] left-0 flex h-[347px] w-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-r-[30px] bg-white px-3 py-5 text-black shadow-[4px_4px_7px_rgba(0,0,0,0.2)] transition-colors focus-visible:outline-2 max-md:hidden"
    >
      <span className="grid size-8 shrink-0 place-items-center">
        <Icon className="size-[21px]" />
      </span>
      <span className="text-xl leading-[1.2] font-medium whitespace-nowrap [writing-mode:sideways-lr]">
        {label}
      </span>
    </button>
  );
}
