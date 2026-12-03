import { useCallback, useEffect, useState } from "react";

import { api } from "@/lib/api";
import { useWhenPageHidden } from "@/lib/pageHidden";

import {
  type LoggedInUser,
  type LoggedInUserAnswer,
  loadLoggedInUser,
} from "./loggedInUserRequests";

export type LoggedInUserState = { kind: "loading" } | LoggedInUserAnswer;

const LOADING: LoggedInUserState = { kind: "loading" };

export function useLoggedInUser() {
  const [state, setState] = useState<LoggedInUserState>(LOADING);
  const forgetUser = useCallback(() => setState(LOADING), []);
  const showChangedUser = useCallback(
    (user: LoggedInUser) => setState((current) => stateWithChangedUser(current, user)),
    [],
  );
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

  return { state, showChangedUser };
}

function stateWithChangedUser(current: LoggedInUserState, user: LoggedInUser): LoggedInUserState {
  return current.kind === "loaded" ? { kind: "loaded", user } : current;
}
