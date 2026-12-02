import { useCallback, useEffect, useState } from "react";

import { api } from "@/lib/api";

import { type LoggedInUserAnswer, loadLoggedInUser } from "./loggedInUserRequests";
import { useWhenPageHidden } from "./useWhenPageHidden";

export type LoggedInUserState = { kind: "loading" } | LoggedInUserAnswer;

const LOADING: LoggedInUserState = { kind: "loading" };

export function useLoggedInUser(): LoggedInUserState {
  const [state, setState] = useState(LOADING);
  const forgetUser = useCallback(() => setState(LOADING), []);
  useWhenPageHidden(forgetUser);

  useEffect(() => {
    let isStillWanted = true;
    void loadLoggedInUser(api).then((answer) => {
      if (isStillWanted) setState(answer);
    });
    return () => {
      isStillWanted = false;
    };
  }, []);

  return state;
}
