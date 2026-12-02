import type { useRouter } from "next/navigation";

import { type Account, rememberLoggedIn } from "./loggedInCookie";
import { HOME_PATH } from "./routing";

type Router = ReturnType<typeof useRouter>;

export function openApp(router: Router, account: Account) {
  rememberLoggedIn(account);
  router.replace(HOME_PATH);
}
