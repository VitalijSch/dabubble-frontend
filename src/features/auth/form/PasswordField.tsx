"use client";

import { type ChangeEvent, type MouseEvent, useState } from "react";

import { LockIcon, VisibilityIcon, VisibilityOffIcon } from "@/components/icons";
import { TextField, type TextFieldProps } from "@/components/TextField";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "icon" | "iconAction" | "ref">;

export function PasswordField({ onChange, ...props }: PasswordFieldProps) {
  const [hasPassword, setHasPassword] = useState(false);
  const [showsPassword, setShowsPassword] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const isFilled = event.currentTarget.value !== "";
    setHasPassword(isFilled);
    if (!isFilled) setShowsPassword(false);
    onChange?.(event);
  }

  return (
    <TextField
      {...props}
      icon={LockIcon}
      type={showsPassword ? "text" : "password"}
      onChange={handleChange}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      iconAction={
        hasPassword && (
          <ShowPasswordButton
            showsPassword={showsPassword}
            onToggle={() => setShowsPassword((shows) => !shows)}
          />
        )
      }
    />
  );
}

function ShowPasswordButton({
  showsPassword,
  onToggle,
}: {
  showsPassword: boolean;
  onToggle: () => void;
}) {
  const Eye = showsPassword ? VisibilityOffIcon : VisibilityIcon;
  return (
    <button
      type="button"
      aria-label={showsPassword ? "Passwort verbergen" : "Passwort anzeigen"}
      onMouseDown={keepFocusInPasswordField}
      onClick={onToggle}
      className="text-muted hover:text-purple-1 hover:bg-line/30 active:bg-line/40 focus-visible:outline-purple-1 flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2"
    >
      <Eye className="size-6" />
    </button>
  );
}

function keepFocusInPasswordField(event: MouseEvent) {
  event.preventDefault();
}
