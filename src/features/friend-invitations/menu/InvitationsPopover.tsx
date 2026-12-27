import { type ReactNode, type Ref, useId } from "react";

import { PopupTitle } from "@/components/PopupTitle";
import { useCloseOnClickBeside } from "@/components/useCloseOnClickBeside";

const PLACE_BELOW_HEADER =
  "[--popover-width:min(400px,calc(100%-32px))] inset-auto top-[111px] right-4 w-(--popover-width) max-w-none rounded-[30px_0_30px_30px]";
const RIGHT_BELOW_THE_ICON =
  "supports-[anchor-name:--icon]:top-[calc(anchor(--invitations-icon_bottom)+30px)] supports-[anchor-name:--icon]:right-[min(anchor(--invitations-icon_right),calc(100%-var(--popover-width)-16px))]";
const FADE_AND_GROW =
  "origin-top-right -translate-y-2 scale-95 opacity-0 transition-all transition-discrete duration-200 ease-out open:translate-y-0 open:scale-100 open:opacity-100 motion-reduce:transition-none starting:open:-translate-y-2 starting:open:scale-95 starting:open:opacity-0";
const FADING_BACKDROP =
  "backdrop:bg-black/40 backdrop:opacity-0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-200 open:backdrop:opacity-100 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0";

type InvitationsPopoverProps = {
  ref: Ref<HTMLDialogElement>;
  onClose: () => void;
  children: ReactNode;
};

export function InvitationsPopover({ ref, onClose, children }: InvitationsPopoverProps) {
  const titleId = useId();
  const clickBesideCloses = useCloseOnClickBeside(onClose);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...clickBesideCloses}
      className={`bg-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] ${PLACE_BELOW_HEADER} ${RIGHT_BELOW_THE_ICON} ${FADE_AND_GROW} ${FADING_BACKDROP}`}
    >
      <div className="flex max-h-[min(560px,calc(100dvh-143px))] flex-col gap-5 px-6 py-6">
        <PopupTitle title="Einladungen" titleId={titleId} onClose={onClose} />
        <div className="-mx-1 flex min-h-0 flex-col gap-5 overflow-y-auto px-1">{children}</div>
      </div>
    </dialog>
  );
}
