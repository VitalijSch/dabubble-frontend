import { SendIcon } from "@/components/icons";

import { NoticeOverlay } from "../card/NoticeOverlay";
import { EMAIL_SENT_TIMING, visibleMsOf } from "../card/noticeTimings";

export const EMAIL_SENT_NOTICE_VISIBLE_MS = visibleMsOf(EMAIL_SENT_TIMING);

const FIGMA_SIZE = "sm:h-[149px] sm:w-[441px] sm:gap-7 sm:p-[50px]";
const CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE =
  "min-[111.25rem]:right-auto min-[111.25rem]:left-[calc(75%+174.5px)] min-[111.25rem]:-translate-x-1/2";

export function EmailSentOverlay() {
  return (
    <NoticeOverlay
      timing={EMAIL_SENT_TIMING}
      className={`flex items-center justify-center gap-5 px-6 py-8 ${FIGMA_SIZE} ${CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE}`}
    >
      <SendIcon className="size-8 shrink-0 sm:size-10" />
      <p className="text-[28px] leading-[1.35] font-bold whitespace-nowrap sm:text-4xl sm:leading-[49px]">
        E-Mail gesendet
      </p>
    </NoticeOverlay>
  );
}
