const SHOWN = "opacity-100 transition-opacity";
const HIDDEN = "invisible opacity-0 transition-[opacity,visibility]";

export function AvatarCircleBackdrop({
  isShown,
  onClose,
}: {
  isShown: boolean;
  onClose: () => void;
}) {
  const visibility = isShown ? SHOWN : HIDDEN;

  return (
    <div
      aria-hidden="true"
      onClick={onClose}
      className={`absolute inset-0 z-10 rounded-[inherit] bg-white/85 backdrop-blur-[2px] duration-300 ease-out motion-reduce:transition-none ${visibility}`}
    />
  );
}
