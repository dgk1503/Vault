import { useReveal } from "./useReveal";

const HALL_INDEX = [
  { num: "00", label: "Entrance", desc: "Objects of quiet gravity", href: "#top" },
  { num: "01", label: "Hall I", desc: "The still centerpiece", href: "#hall-i" },
  { num: "02", label: "Hall II", desc: "Reassembled light", href: "#hall-ii" },
  { num: "03", label: "Hall III", desc: "After the dispersal", href: "#hall-iii" },
];

export function Visit() {
  const ref = useReveal<HTMLElement>();

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="visit"
      ref={ref}
      className="relative flex min-h-svh flex-col justify-between overflow-x-clip px-6 pb-12 pt-28 md:px-12 md:pb-14 md:pt-32"
    >
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="mask-line">
            <span data-reveal className="eyebrow block">
              Visit
            </span>
          </span>
          <span data-reveal-fade className="catalog-num text-primary/75">
            ARC // COLOPHON
          </span>
        </div>

        <h2 className="display mt-8 text-[clamp(3.2rem,13.5vw,7.8rem)] leading-[0.95] text-bone">
          <span className="mask-line">
            <span data-reveal className="block">
              Open always,
            </span>
          </span>
          <span className="mask-line">
            <span data-reveal className="block text-primary">
              to everyone
            </span>
          </span>
        </h2>

        {/* Practical exhibition details */}
        <div className="mt-16 grid gap-10 md:grid-cols-3 md:gap-12">
          <div data-reveal-line className="col-span-full h-px bg-border-strong" />
          {[
            { n: "01", k: "Hours", v: "00:00 to 24:00, perpetual" },
            { n: "02", k: "Admission", v: "Free, no ticket required" },
            { n: "03", k: "Location", v: "Everywhere with a signal" },
          ].map((c) => (
            <div key={c.k} data-reveal-fade className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="catalog-num text-primary/80">{c.n}</span>
                <p className="eyebrow">{c.k}</p>
              </div>
              <p className="text-sm text-bone md:text-[0.9375rem]">{c.v}</p>
            </div>
          ))}
        </div>

        {/* Interactive Exhibition Index */}
        <div className="mt-20 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5">Exhibition Index</p>
            <div data-reveal-line className="h-px w-full bg-border-strong" />
            <ul>
              {HALL_INDEX.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={go(item.href)}
                    data-cursor="Jump"
                    className="group flex items-center justify-between gap-6 py-4 transition-colors duration-300"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="catalog-num text-primary/75">
                        {item.num}
                      </span>
                      <span className="display text-2xl text-bone transition-colors duration-300 group-hover:text-primary md:text-3xl">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="hidden text-xs text-muted-foreground transition-colors duration-300 group-hover:text-bone sm:inline">
                        {item.desc}
                      </span>
                      <span
                        aria-hidden
                        className="text-sm text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
                      >
                        →
                      </span>
                    </div>
                  </a>
                  <div data-reveal-line className="h-px w-full bg-border" />
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <a
              href="#top"
              data-magnetic
              data-cursor="Top"
              onClick={go("#top")}
              className="btn-plinth px-8 py-4 text-xs uppercase tracking-[0.22em]"
            >
              <span>Return to the entrance</span>
              <span
                aria-hidden
                className="inline-block text-sm leading-none transition-transform duration-500"
              >
                ↑
              </span>
            </a>
          </div>
        </div>
      </div>

      <footer className="mx-auto mt-20 flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <span className="eyebrow">Vault · Digital Museum</span>
        <a
          href="https://github.com/dgk1503"
          target="_blank"
          rel="noreferrer"
          className="eyebrow text-bone/80 transition-colors duration-300 hover:text-primary"
        >
          created with love by <span className="text-primary">dgk</span>
        </a>
      </footer>
    </section>
  );
}
