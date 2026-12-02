"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { api } from "@/lib/api";
import { useWhenPageHidden } from "@/lib/pageHidden";

import { leaveApp } from "../session/openApp";
import { logOut } from "./logOutRequests";

export type LogOutState =
  { kind: "idle" } | { kind: "pending" } | { kind: "failed"; message: string };

export type LogOut = { state: LogOutState; start: () => void };

const IDLE: LogOutState = { kind: "idle" };
const PENDING: LogOutState = { kind: "pending" };

export function useLogOut(): LogOut {
  const router = useRouter();
  const [state, setState] = useState(IDLE);
  const startOver = useCallback(() => setState(IDLE), []);
  useWhenPageHidden(startOver);

  const logOutAndLeaveApp = async () => {
    setState(PENDING);
    const result = await logOut(api);
    if (result.ok) return leaveApp(router);
    setState({ kind: "failed", message: result.message });
  };

  return { state, start: () => void logOutAndLeaveApp() };
}
