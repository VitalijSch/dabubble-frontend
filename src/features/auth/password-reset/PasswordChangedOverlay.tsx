import { NoticeOverlay } from "../card/NoticeOverlay";
import { PASSWORD_CHANGED_TIMING, visibleMsOf } from "../card/noticeTimings";

export const PASSWORD_CHANGED_NOTICE_VISIBLE_MS = visibleMsOf(PASSWORD_CHANGED_TIMING);

const FIGMA_SIZE = "sm:h-[149px] sm:w-[273px] sm:p-[50px]";
const CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE =
  "min-[89.875rem]:right-auto min-[89.875rem]:left-[calc(75%+173px)] min-[89.875rem]:-translate-x-1/2";

export function PasswordChangedOverlay() {
  return (
    <NoticeOverlay
      timing={PASSWORD_CHANGED_TIMING}
      className={`flex items-center justify-center px-6 py-8 ${FIGMA_SIZE} ${CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE}`}
    >
      <p className="text-[28px] leading-[1.35] font-bold whitespace-nowrap sm:text-4xl sm:leading-[49px]">
        <span className="sr-only">Dein Passwort wurde geändert. </span>
        Anmelden
      </p>
    </NoticeOverlay>
  );
}
