const LARGE = "h-[49px] rounded-[25px] px-[25px] text-lg leading-[25px]";
const SMALL = "h-[35px] rounded-full px-3 text-sm";

const primaryLook =
  "bg-purple-1 focus-visible:outline-purple-1 font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";
const primaryButtonLook = `${primaryLook} enabled:hover:bg-purple-2 enabled:cursor-pointer disabled:bg-muted disabled:cursor-not-allowed`;

export const primaryButton = `${LARGE} ${primaryButtonLook}`;

export const smallPrimaryButton = `${SMALL} ${primaryButtonLook}`;

export const primaryButtonLink = `${LARGE} ${primaryLook} hover:bg-purple-2 inline-flex items-center`;

export const textLink =
  "font-figtree text-purple-2 hover:text-purple-1 focus-visible:outline-purple-1 rounded-full text-lg leading-[1.2] transition-colors focus-visible:outline-2";

const secondaryButtonLook =
  "border-purple-2 text-purple-1 enabled:hover:bg-purple-2 focus-visible:outline-purple-1 enabled:cursor-pointer disabled:cursor-not-allowed disabled:border-muted disabled:text-muted border font-bold transition-colors enabled:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2";

export const secondaryButton = `${LARGE} ${secondaryButtonLook}`;

export const smallSecondaryButton = `${SMALL} ${secondaryButtonLook}`;
