import { AuthCard } from "./AuthCard";
import { BackLink } from "./BackLink";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { LOGIN_PATH } from "./routing";

export function ResetPassword() {
  return (
    <AuthCard
      title="Passwort zurücksetzen"
      layout="slimForm"
      backLink={<BackLink href={LOGIN_PATH} />}
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
