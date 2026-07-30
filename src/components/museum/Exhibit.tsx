import { useReveal } from "./useReveal";

export interface ExhibitProps {
  id: string;
  index: string;
  title: string;
  accent?: string;
  body: string;
  meta: { label: string; value: string }[];
  align?: "left" | "right";
}

/** Reusable exhibit hall: editorial type, staggered reveals, subtle parallax plinth. */
export function Exhibit({
  id,
  index,
  title,
  accent,
  body,
  meta,
  align = "left",
}: ExhibitProps) {
  const ref = useReveal<HTMLElement>();

  return (
    <section
      id={id}
      ref={ref}
      className="relative flex min-h-svh items-center px-6 py-32 md:px-12"
    >
      <div
        className={`mx-auto grid w-full max-w-[1180px] gap-14 md:grid-cols-12 md:items-end ${
          align === "right" ? "md:[direction:rtl]" : ""
        }`}
      >
        <div className="md:col-span-7 md:[direction:ltr]">
          <span className="block overflow-hidden">
            <span data-reveal className="eyebrow block">
              {index}
            </span>
          </span>
          <h2 className="display mt-6 text-[13vw] leading-[0.9] text-bone md:text-[6vw]">
            <span className="block overflow-hidden">
              <span data-reveal className="block">
                {title}
              </span>
            </span>
            {accent && (
              <span className="block overflow-hidden">
                <span data-reveal className="block italic text-primary">
                  {accent}
                </span>
              </span>
            )}
          </h2>
        </div>

        <div className="md:col-span-5 md:[direction:ltr]">
          <span className="block overflow-hidden">
            <p
              data-reveal
              className="max-w-md text-sm leading-relaxed text-muted-foreground"
            >
              {body}
            </p>
          </span>
          <dl className="mt-10 divide-y divide-border border-y border-border">
            {meta.map((m) => (
              <div
                key={m.label}
                className="flex items-baseline justify-between gap-6 py-3"
              >
                <dt className="eyebrow">{m.label}</dt>
                <dd className="text-sm text-bone">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
