import Link from "next/link";

import { CheckBoxBlankIcon, CheckBoxIcon } from "@/components/icons";
import { textLink } from "@/components/styles";

import { PRIVACY_POLICY_PATH } from "../session/routing";
import { INPUT_NAME_OF_FIELD } from "./signUpChecks";

const SQUARE = "relative size-6 transition-colors";
const PURPLE_SQUARE = `${SQUARE} text-purple-2 group-hover:text-purple-1 group-has-[a:hover]:text-purple-2`;
const SQUARE_WITH_ERROR = `${SQUARE} text-error`;

export function PrivacyCheckbox({ hasError, messageId }: { hasError: boolean; messageId: string }) {
  const emptySquare = hasError ? SQUARE_WITH_ERROR : PURPLE_SQUARE;

  return (
    <label className="group font-open-sans text-menu flex cursor-pointer items-center gap-2 leading-[1.2]">
      <span data-testid="privacy-box" className="relative size-6 shrink-0">
        <input
          type="checkbox"
          name={INPUT_NAME_OF_FIELD.accept_privacy_policy}
          className="peer sr-only"
          aria-invalid={hasError ? true : undefined}
          aria-describedby={hasError ? messageId : undefined}
        />
        <span
          aria-hidden="true"
          className="group-hover:bg-surface group-active:bg-line/40 peer-focus-visible:outline-purple-1 absolute -inset-2 rounded-full transition-colors group-has-[a:hover]:bg-transparent peer-focus-visible:outline-2"
        />
        <CheckBoxBlankIcon className={`${emptySquare} peer-checked:hidden`} />
        <CheckBoxIcon className={`${PURPLE_SQUARE} hidden peer-checked:block`} />
      </span>
      <span>
        Ich stimme der{" "}
        <Link href={PRIVACY_POLICY_PATH} className={`${textLink} py-[5px]`}>
          Datenschutzerklärung
        </Link>{" "}
        zu.
      </span>
    </label>
  );
}
