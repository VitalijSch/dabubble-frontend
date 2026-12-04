const GROWING_HOVER_BACKGROUND =
  "before:bg-purple-1/10 before:absolute before:scale-50 before:rounded-full before:opacity-0 before:transition before:duration-200 hover:before:scale-100 hover:before:opacity-100 active:before:bg-purple-1/20 motion-reduce:before:transition-none";

export const GROWING_HOVER_CIRCLE = `${GROWING_HOVER_BACKGROUND} before:-inset-[7px]`;

export const GROWING_HOVER_PILL = `${GROWING_HOVER_BACKGROUND} before:-inset-x-3 before:-inset-y-1.5`;

export const GROWING_HOVER_FILL = `${GROWING_HOVER_BACKGROUND} before:inset-0`;
