import { type ReactNode, type Ref, useId } from "react";

import { PopupTitle } from "./PopupTitle";
import { useCloseOnClickBeside } from "./useCloseOnClickBeside";

type PopupDialogProps = {
  ref: Ref<HTMLDialogElement>;
  title: string;
  onClose: () => void;
  onClosed: () => void;
  children: ReactNode;
};

export function PopupDialog({ ref, title, onClose, onClosed, children }: PopupDialogProps) {
  const titleId = useId();
  const clickBesideCloses = useCloseOnClickBeside(onClose);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClosed}
      {...clickBesideCloses}
      className="m-auto w-[500px] max-w-[calc(100vw-32px)] rounded-[30px] bg-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-[30px] px-6 py-8 sm:px-10 sm:py-[45px]">
        <PopupTitle title={title} titleId={titleId} onClose={onClose} />
        {children}
      </div>
    </dialog>
  );
}
