import { LeftPanelCloseIcon } from "@/components/icons";

export function WorkspaceMenuTab() {
  return (
    <button
      type="button"
      className="fixed top-[calc(50%+41px)] left-0 flex h-[347px] w-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-r-[30px] bg-white px-3 py-5 text-black shadow-[4px_4px_7px_rgba(0,0,0,0.2)] max-md:hidden"
    >
      <span className="grid size-8 shrink-0 place-items-center">
        <LeftPanelCloseIcon className="size-[21px]" />
      </span>
      <span className="text-xl leading-[1.2] font-medium whitespace-nowrap [writing-mode:sideways-lr]">
        Workspace-Menü schließen
      </span>
    </button>
  );
}
