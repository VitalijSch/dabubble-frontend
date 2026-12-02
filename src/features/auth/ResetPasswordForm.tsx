import { PasswordField } from "./PasswordField";
import { primaryButton } from "./styles";

export function ResetPasswordForm() {
  return (
    <form noValidate className="mt-10">
      <PasswordField
        label="Neues Passwort"
        name="new_password"
        autoComplete="new-password"
        placeholder="Neues Passwort"
      />
      <div className="mt-[15px]">
        <PasswordField
          label="Neues Passwort bestätigen"
          name="repeated_password"
          autoComplete="new-password"
          placeholder="Neues Passwort bestätigen"
        />
      </div>
      <div className="mt-[15px] flex justify-end">
        <button type="submit" disabled className={primaryButton}>
          Passwort ändern
        </button>
      </div>
    </form>
  );
}
