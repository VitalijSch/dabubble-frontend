import type { ReactNode } from "react";

const LAYOUT = {
  form: { card: "max-w-[606px]", content: "" },
  narrowForm: { card: "max-w-[698px]", content: "sm:px-[53px]" },
  slimForm: { card: "max-w-[692px]", content: "mx-auto max-w-[400px]" },
  longText: {
    card: "flex h-[calc(100dvh-452px)] min-h-min max-w-[720px] flex-col md:h-[calc(100dvh-323px)]",
    content: "flex basis-0 grow flex-col",
  },
} as const;

type CardProps = {
  title: string;
  layout?: keyof typeof LAYOUT;
  description?: ReactNode;
  backLink?: ReactNode;
  children: ReactNode;
};

export function Card({ title, layout = "form", description, backLink, children }: CardProps) {
  const spaceBelowDescription = description ? "mt-[41px]" : "";

  return (
    <section
      aria-labelledby="card-title"
      className={`${LAYOUT[layout].card} relative w-full rounded-[30px] bg-white px-6 py-10 shadow-[0_2px_10px_rgba(0,0,0,0.08)] sm:px-[53px]`}
    >
      {backLink}

      <header className="flex flex-col gap-8 text-center sm:px-[14px]">
        <h1
          id="card-title"
          className="text-purple-1 px-8 text-[30px] leading-[1.2] font-bold sm:px-0 sm:text-[46px]"
        >
          {title}
        </h1>
        {description && <p className="text-xl leading-[1.2]">{description}</p>}
      </header>

      <div className={`${LAYOUT[layout].content} ${spaceBelowDescription}`}>{children}</div>
    </section>
  );
}
