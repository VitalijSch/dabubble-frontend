import Link from "next/link";

import { primaryButtonLink } from "@/components/styles";

import { LOGIN_PATH } from "../session/routing";

export function GoToLoginLink() {
  return (
    <div className="flex justify-end">
      <Link href={LOGIN_PATH} className={primaryButtonLink}>
        Zur Anmeldung
      </Link>
    </div>
  );
}
