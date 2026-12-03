const SHOWN = "visible opacity-100 transition-opacity";
const HIDDEN = "invisible opacity-0 transition-[opacity,visibility]";

export function DimmedPage({ isShown, onClick }: { isShown: boolean; onClick: () => void }) {
  const visibility = isShown ? SHOWN : HIDDEN;

  return (
    <div
      data-testid="dimmed-page"
      aria-hidden="true"
      onClick={onClick}
      className={`fixed inset-0 z-40 bg-black/40 duration-200 ease-out motion-reduce:transition-none ${visibility}`}
    />
  );
}
