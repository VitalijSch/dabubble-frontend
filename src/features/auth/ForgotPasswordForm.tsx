import { MailIcon } from "./icons";
import { primaryButton } from "./styles";
import { TextField } from "./TextField";

export function ForgotPasswordForm() {
  return (
    <form noValidate>
      <TextField
        label="E-Mail-Adresse"
        icon={MailIcon}
        type="email"
        name="email"
        autoComplete="email"
        placeholder="beispielname@email.com"
      />
      <p className="text-muted mx-auto mt-[15px] max-w-[354px] text-center text-xl leading-[1.2]">
        Wir senden Ihnen eine E-Mail, über die Sie Ihr Passwort ändern können.
      </p>
      <div className="mt-10 flex justify-end">
        <button type="submit" disabled className={primaryButton}>
          E-Mail senden
        </button>
      </div>
    </form>
  );
}
