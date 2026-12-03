import Link from "next/link";
import type { MouseEvent } from "react";

import { ArrowBackIcon } from "@/components/icons";

type BackLinkProps = {
  href: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function BackLink({ href, onClick }: BackLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Zurück"
      className="hover:bg-surface hover:text-purple-1 focus-visible:outline-purple-1 absolute top-[38px] left-3 flex size-10 items-center justify-center rounded-full text-black transition-colors focus-visible:outline-2 sm:top-[45px] sm:left-8"
    >
      <ArrowBackIcon className="size-6" />
    </Link>
  );
}
