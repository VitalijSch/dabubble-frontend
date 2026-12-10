import type { FormEvent, Ref } from "react";

import { MailIcon } from "@/components/icons";
import { primaryButton } from "@/components/styles";
import { TextField } from "@/components/TextField";

export function InviteFriendForm({ emailFieldRef }: { emailFieldRef: Ref<HTMLInputElement> }) {
  return (
    <form onSubmit={keepDialogOpen} className="flex flex-col gap-2">
      <TextField
        ref={emailFieldRef}
        label="E-Mail-Adresse"
        icon={MailIcon}
        type="email"
        placeholder="beispielname@email.com"
      />
      <button type="submit" className={`${primaryButton} self-end`}>
        Einladen
      </button>
    </form>
  );
}

function keepDialogOpen(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}
