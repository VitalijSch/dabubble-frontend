"use client";

import { createContext, type ReactNode, use, useCallback, useState } from "react";

import type { SignUpDetails } from "./signUpChecks";

type SignUpState = {
  details: SignUpDetails | undefined;
  rememberCheckedDetails: (details: SignUpDetails) => void;
  forgetCheckedDetails: () => void;
  signUpRun: number;
  finishSignUp: () => void;
};

const SignUpContext = createContext<SignUpState | undefined>(undefined);

export function SignUpProvider({ children }: { children: ReactNode }) {
  const [details, rememberCheckedDetails] = useState<SignUpDetails>();
  const [signUpRun, setSignUpRun] = useState(0);

  const forgetCheckedDetails = useCallback(() => rememberCheckedDetails(undefined), []);

  const finishSignUp = useCallback(() => {
    forgetCheckedDetails();
    setSignUpRun((run) => run + 1);
  }, [forgetCheckedDetails]);

  return (
    <SignUpContext
      value={{ details, rememberCheckedDetails, forgetCheckedDetails, signUpRun, finishSignUp }}
    >
      {children}
    </SignUpContext>
  );
}

export function useSignUp(): SignUpState {
  const state = use(SignUpContext);
  if (!state)
    throw new Error("useSignUp needs a <SignUpProvider> (src/app/(auth)/sign-up/layout.tsx).");
  return state;
}
