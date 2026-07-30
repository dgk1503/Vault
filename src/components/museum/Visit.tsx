import { useReveal } from "./useReveal";

export function Visit() {
  const ref = useReveal<HTMLElement>();

  return (
    <section
      id="visit"
      ref={ref}
      className="relative flex min-h-svh flex-col justify-between px-6 py-24 md:px-12"
    >
      <div className="mx-auto w-full max-w-[1180px]">
        <span className="block overflow-hidden">
          <span data-reveal className="eyebrow block">
            Visit
          </span>
        </span>
        <h2 className="display mt-8 text-[14vw] leading-[0.88] text-bone md:text-[8vw]">
          <span className="block overflow-hidden">
            <span data-reveal className="block">
              Open always,
            </span>
          </span>
          <span className="block overflow-hidden">
            <span data-reveal className="block italic text-primary">
              to everyone
            </span>
          </span>
        </h2>

        <div className="mt-16 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
          {[
            { k: "Hours", v: "00:00 — 24:00, perpetual" },
            { k: "Admission", v: "Free, no ticket required" },
            { k: "Location", v: "Everywhere with a signal" },
          ].map((c) => (
            <div key={c.k}>
              <p className="eyebrow">{c.k}</p>
              <p className="mt-3 text-sm text-bone">{c.v}</p>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <a
            href="#top"
            data-magnetic
            onClick={(e) => {
              e.preventDefault();
              document
                .querySelector("#top")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="group inline-flex items-center gap-4 rounded-full border border-border px-8 py-4 text-sm text-bone transition-colors duration-500 hover:border-primary/60 hover:bg-primary/10"
          >
            Return to the entrance
            <span className="inline-block transition-transform duration-500 group-hover:-translate-y-1">
              ↑
            </span>
          </a>
        </div>
      </div>

      <footer className="mx-auto mt-24 flex w-full max-w-[1180px] items-center justify-between border-t border-border pt-6">
        <span className="eyebrow">Vault — Digital Museum</span>
        <a
          href="https://github.com/dgk1503"
          target="_blank"
          rel="noreferrer"
          className="eyebrow text-bone/80 transition-colors duration-300 hover:text-primary"
        >
          created with love by{" "}
          <span className="text-primary cursor-none">dgk</span>
        </a>
      </footer>
    </section>
  );
}
