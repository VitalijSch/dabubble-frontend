import Link from "next/link";

import { LOGIN_PATH } from "../session/routing";
import { primaryButtonLink } from "../form/styles";

export function GoToLoginLink() {
  return (
    <div className="flex justify-end">
      <Link href={LOGIN_PATH} className={primaryButtonLink}>
        Zur Anmeldung
      </Link>
    </div>
  );
}
