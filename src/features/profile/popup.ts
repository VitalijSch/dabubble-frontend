const SHOWN = "visible translate-y-0 scale-100 opacity-100 transition-[opacity,scale,translate]";
const HIDDEN =
  "invisible -translate-y-2 scale-95 opacity-0 transition-[opacity,scale,translate,visibility]";

export const POPUP_BELOW_PROFILE_MENU =
  "absolute top-[calc(100%+16px)] right-0 z-50 origin-top-right rounded-[30px_0_30px_30px] bg-white shadow-[0_6px_10px_rgba(0,0,0,0.2)] duration-200 ease-out motion-reduce:transition-none md:-right-[15px]";

export function popupVisibility(isShown: boolean) {
  return isShown ? SHOWN : HIDDEN;
}
