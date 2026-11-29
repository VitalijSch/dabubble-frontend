import type { ReactNode } from "react";

export function FormMessage({
  id,
  spacing = "",
  children,
}: {
  id?: string;
  spacing?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className={`text-error flex min-h-10 items-center text-sm leading-[19px] ${spacing}`}
    >
      {children}
    </p>
  );
}
