import type { useRouter } from "next/navigation";

import { type Account, forgetLoggedIn, rememberLoggedIn } from "./loggedInCookie";
import { HOME_PATH, LOGIN_PATH } from "./routing";

type Router = ReturnType<typeof useRouter>;

export function openApp(router: Router, account: Account) {
  rememberLoggedIn(account);
  router.replace(HOME_PATH);
}

export function leaveApp(router: Router) {
  forgetLoggedIn();
  router.replace(LOGIN_PATH);
}
