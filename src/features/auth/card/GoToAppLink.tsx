import Link from "next/link";

import { HOME_PATH } from "../session/routing";
import { primaryButtonLink } from "../form/styles";

export function GoToAppLink() {
  return (
    <div className="flex justify-end">
      <Link href={HOME_PATH} className={primaryButtonLink}>
        Weiter zu DABubble
      </Link>
    </div>
  );
}
