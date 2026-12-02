import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function MaterialSymbol({ d, ...props }: IconProps & { d: string }) {
  return (
    <svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" {...props}>
      <path d={d} />
    </svg>
  );
}

export const ArrowDownIcon = (props: IconProps) => (
  <MaterialSymbol {...props} d="M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z" />
);

export const CloseIcon = (props: IconProps) => (
  <MaterialSymbol
    {...props}
    d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"
  />
);

export const MailIcon = (props: IconProps) => (
  <MaterialSymbol
    {...props}
    d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"
  />
);
