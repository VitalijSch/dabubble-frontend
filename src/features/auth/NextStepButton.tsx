import { primaryButton } from "./styles";

export function NextStepButton({ isDisabled }: { isDisabled: boolean }) {
  return (
    <div className="flex justify-end">
      <button type="submit" disabled={isDisabled} className={primaryButton}>
        Weiter
      </button>
    </div>
  );
}
