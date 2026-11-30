import { GoogleIcon, MailIcon } from "./icons";
import { PasswordField } from "./PasswordField";
import { primaryButton, secondaryButton, textLink } from "./styles";
import { TextField } from "./TextField";

export function LoginForm() {
  return (
    <form noValidate>
      <div className="flex flex-col gap-[15px]">
        <TextField
          label="E-Mail-Adresse"
          icon={MailIcon}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="beispielname@email.com"
        />
        <PasswordField
          label="Passwort"
          name="password"
          autoComplete="current-password"
          placeholder="Passwort"
        />
      </div>

      <ForgotPasswordButton />
      <OrDivider />
      <GoogleLoginButton />
      <LoginButtons />
    </form>
  );
}

function ForgotPasswordButton() {
  return (
    <div className="mt-[15px] flex justify-center">
      <button type="button" className={`${textLink} cursor-pointer px-[15px] py-[5px]`}>
        Passwort vergessen?
      </button>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="mt-[33px] flex h-[30px] items-center">
      <span className="bg-line h-px flex-1" />
      <span className="px-[15px] text-lg leading-[25px]">ODER</span>
      <span className="bg-line h-px flex-1" />
    </div>
  );
}

function GoogleLoginButton() {
  return (
    <button
      type="button"
      className="bg-surface text-purple-1 hover:border-purple-1 focus-visible:outline-purple-1 mt-[43px] flex h-[60px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-transparent px-4 text-lg leading-[1.2] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-5 sm:px-8"
    >
      <GoogleIcon className="size-[38px] shrink-0" />
      Anmelden mit Google
    </button>
  );
}

function LoginButtons() {
  return (
    <div className="mt-[43px] flex flex-wrap justify-center gap-x-[30px] gap-y-[15px]">
      <button type="button" className={primaryButton}>
        Anmelden
      </button>
      <button type="button" className={secondaryButton}>
        Gäste-Login
      </button>
    </div>
  );
}
