"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { api } from "@/lib/api";
import { useWhenPageHidden } from "@/lib/pageHidden";

import { leaveApp } from "../session/openApp";
import { logOut, type LogOutResult } from "./logOutRequests";

export type LogOutState =
  { kind: "idle" } | { kind: "pending" } | { kind: "failed"; message: string };

export type LogOut = { state: LogOutState; start: () => void };

const IDLE: LogOutState = { kind: "idle" };
const PENDING: LogOutState = { kind: "pending" };

export function useLogOut(): LogOut {
  const router = useRouter();
  const logOutRequest = useMutation({ mutationFn: () => logOut(api) });
  useWhenPageHidden(logOutRequest.reset);

  function logOutAndLeaveApp() {
    logOutRequest.mutate(undefined, {
      onSuccess: (result) => {
        if (result.ok) leaveApp(router);
      },
    });
  }

  return { state: stateOf(logOutRequest.isPending, logOutRequest.data), start: logOutAndLeaveApp };
}

function stateOf(isPending: boolean, result: LogOutResult | undefined): LogOutState {
  if (isPending || result?.ok === true) return PENDING;
  if (result === undefined) return IDLE;
  return { kind: "failed", message: result.message };
}
