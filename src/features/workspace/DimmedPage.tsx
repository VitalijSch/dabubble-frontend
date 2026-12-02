export function DimmedPage({ isShown, onClick }: { isShown: boolean; onClick: () => void }) {
  const visibility = isShown ? "visible opacity-100" : "invisible opacity-0";

  return (
    <div
      data-testid="dimmed-page"
      aria-hidden="true"
      onClick={onClick}
      className={`fixed inset-0 z-40 bg-black/40 transition-[opacity,visibility] duration-200 ease-out motion-reduce:transition-none ${visibility}`}
    />
  );
}
