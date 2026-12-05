import { useCallback, useEffect, useState } from "react";

import { api } from "@/lib/api";
import { useWhenPageHidden } from "@/lib/pageHidden";

import {
  type LoggedInUser,
  type LoggedInUserAnswer,
  loadLoggedInUser,
  PROFILE_NOT_LOADED,
} from "./loggedInUserRequests";

export type LoggedInUserState =
  | { kind: "loading" }
  | { kind: "loaded"; user: LoggedInUser }
  | { kind: "loggedOut" }
  | { kind: "failed"; message: string };

const LOADING: LoggedInUserState = { kind: "loading" };
const FAILED: LoggedInUserState = { kind: "failed", message: PROFILE_NOT_LOADED };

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
      if (isStillWanted) setState(stateFor(answer));
    });
    return () => {
      isStillWanted = false;
    };
  }, []);

  return { state, showChangedUser };
}

function stateFor(answer: LoggedInUserAnswer): LoggedInUserState {
  return answer.kind === "temporaryFailure" ? FAILED : answer;
}

function stateWithChangedUser(current: LoggedInUserState, user: LoggedInUser): LoggedInUserState {
  return current.kind === "loaded" ? { kind: "loaded", user } : current;
}
