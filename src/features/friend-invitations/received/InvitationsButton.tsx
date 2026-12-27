import { GROWING_HOVER_CIRCLE } from "@/components/hoverBackgrounds";
import { MailIcon } from "@/components/icons";

export function InvitationsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Einladungen"
      aria-haspopup="dialog"
      onClick={onClick}
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative size-[30px] shrink-0 cursor-pointer rounded-full text-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-[7px] ${GROWING_HOVER_CIRCLE}`}
    >
      <MailIcon className="relative size-[30px]" />
    </button>
  );
}
