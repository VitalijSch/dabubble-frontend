import { GROWING_HOVER_CIRCLE } from "@/components/hoverBackgrounds";
import { MailIcon } from "@/components/icons";

type InvitationsButtonProps = { label: string; badge?: string; onClick: () => void };

export function InvitationsButton({ label, badge, onClick }: InvitationsButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      onClick={onClick}
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative size-[30px] shrink-0 cursor-pointer rounded-full text-black transition-colors [anchor-name:--invitations-icon] focus-visible:outline-2 focus-visible:outline-offset-[7px] ${GROWING_HOVER_CIRCLE}`}
    >
      <MailIcon className="relative size-[30px]" />
      {badge && <Badge text={badge} />}
    </button>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="bg-purple-1 ring-surface absolute -top-1.5 left-[17px] flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs leading-none font-bold text-white ring-2">
      {text}
    </span>
  );
}
