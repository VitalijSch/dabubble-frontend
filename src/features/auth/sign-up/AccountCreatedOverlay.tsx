import { NoticeOverlay } from "../card/NoticeOverlay";
import { ACCOUNT_CREATED_TIMING, visibleMsOf } from "../card/noticeTimings";

export const ACCOUNT_CREATED_NOTICE_VISIBLE_MS = visibleMsOf(ACCOUNT_CREATED_TIMING);

const CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE =
  "2xl:right-auto 2xl:left-[calc(75%+151.5px)] 2xl:-translate-x-1/2";

export function AccountCreatedOverlay({ email }: { email: string }) {
  return (
    <NoticeOverlay
      timing={ACCOUNT_CREATED_TIMING}
      className={`flex flex-col gap-2 p-8 sm:w-[360px] ${CENTRED_BETWEEN_CARD_AND_RIGHT_EDGE}`}
    >
      <p className="text-[26px] leading-[1.3] font-bold">Prüfe dein Postfach!</p>
      <p className="text-base leading-[1.4] break-words">
        Wir haben dir eine E-Mail an <span className="font-bold">{email}</span> geschickt. Bestätige
        darin deine Adresse, dann kannst du dich anmelden.
      </p>
    </NoticeOverlay>
  );
}
