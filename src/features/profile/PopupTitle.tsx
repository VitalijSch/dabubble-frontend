import type { Ref } from "react";

import { CloseIcon } from "@/components/icons";

const ROUND_ICON_BUTTON =
  "hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-colors focus-visible:outline-2";

type PopupTitleProps = {
  title: string;
  titleId: string;
  closeButtonRef?: Ref<HTMLButtonElement>;
  onClose: () => void;
};

export function PopupTitle({ title, titleId, closeButtonRef, onClose }: PopupTitleProps) {
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <h2
        id={titleId}
        className="text-xl leading-[27px] font-bold text-black sm:text-2xl sm:leading-[33px]"
      >
        {title}
      </h2>
      <button
        ref={closeButtonRef}
        type="button"
        aria-label="Schließen"
        onClick={onClose}
        className={ROUND_ICON_BUTTON}
      >
        <CloseIcon className="size-6" />
      </button>
    </div>
  );
}
