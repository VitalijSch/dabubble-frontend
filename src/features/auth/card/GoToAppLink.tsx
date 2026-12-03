import Link from "next/link";

import { primaryButtonLink } from "@/components/styles";

import { HOME_PATH } from "../session/routing";

export function GoToAppLink() {
  return (
    <div className="flex justify-end">
      <Link href={HOME_PATH} className={primaryButtonLink}>
        Weiter zu DABubble
      </Link>
    </div>
  );
}
