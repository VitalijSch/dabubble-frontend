import { SignUpProvider } from "@/features/auth";

export default function SignUpStepsLayout({ children }: LayoutProps<"/sign-up">) {
  return <SignUpProvider>{children}</SignUpProvider>;
}
