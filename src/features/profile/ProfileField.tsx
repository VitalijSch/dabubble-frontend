import {
  type ComponentType,
  type HTMLInputTypeAttribute,
  type Ref,
  type SVGProps,
  useId,
} from "react";

export type ProfileFieldLook = {
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  type: HTMLInputTypeAttribute;
  autoComplete: string;
  placeholder: string;
};

type ProfileFieldProps = {
  ref?: Ref<HTMLInputElement>;
  look: ProfileFieldLook;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function ProfileField({ ref, look, value, error, onChange }: ProfileFieldProps) {
  const fieldId = useId();
  const errorId = useId();
  const { label, icon: Icon, type, autoComplete, placeholder } = look;
  const border = error ? "border-error" : "border-line hover:border-purple-2";
  const errorLink = error ? { "aria-invalid": true, "aria-describedby": errorId } : {};

  return (
    <div className="flex w-full flex-col gap-[7px]">
      <label
        htmlFor={fieldId}
        className="flex items-end gap-5 text-xl leading-[27px] font-bold text-black"
      >
        <Icon className="size-[30px] shrink-0" />
        {label}
      </label>
      <input
        ref={ref}
        id={fieldId}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...errorLink}
        className={`${border} placeholder:text-muted focus-visible:border-purple-1 h-[52px] w-full rounded-[30px] border px-5 text-lg leading-[1.2] font-medium text-black transition-colors outline-none`}
      />
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="text-error px-5 text-sm leading-[19px]">
      {message}
    </p>
  );
}
