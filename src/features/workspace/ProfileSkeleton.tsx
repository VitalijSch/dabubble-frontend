export const PULSING_SHAPE = "bg-line/40 motion-safe:animate-pulse";

export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Profil wird geladen" className="flex items-center gap-5">
      <span className={`${PULSING_SHAPE} h-8 w-[202px] rounded-full max-md:hidden`} />
      <span className={`${PULSING_SHAPE} size-[70px] shrink-0 rounded-full`} />
    </div>
  );
}
