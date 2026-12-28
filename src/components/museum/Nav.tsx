import { useEffect, useRef, useState } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

const LINKS = [
  { label: "Hall I", num: "01", href: "#hall-i" },
  { label: "Hall II", num: "02", href: "#hall-ii" },
  { label: "Hall III", num: "03", href: "#hall-iii" },
  { label: "Visit", num: "04", href: "#visit" },
];

export function Nav({ ready = true }: { ready?: boolean }) {
  const bar = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const hasAnimated = useRef(false);
  const [pct, setPct] = useState(0);
  const [active, setActive] = useState<string>("#top");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setPct(Math.round(p * 100));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["#top", ...LINKS.map((l) => l.href)];
    const sections = ids
      .map((id) => document.querySelector(id))
      .filter((el): el is Element => Boolean(el));
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActive(`#${visible[0].target.id}`);
        }
      },
      { threshold: [0.2, 0.45, 0.7] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!ready || hasAnimated.current || !headerRef.current) return;
    hasAnimated.current = true;
    if (prefersReducedMotion()) return;
    const { gsap } = setupGsap();
    gsap.fromTo(
      headerRef.current,
      { y: -22, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.05, delay: 0.25, ease: "expo.out" },
    );
  }, [ready]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-6"
      style={ready || prefersReducedMotion() ? undefined : { opacity: 0 }}
    >
      <nav
        aria-label="Primary exhibition navigation"
        className="glass mx-auto flex w-full max-w-[1180px] items-center justify-between rounded-full px-5 py-2.5 md:px-6 md:py-3"
      >
        <a
          href="#top"
          onClick={go("#top")}
          data-magnetic
          className="display flex min-h-[36px] items-center gap-2 text-xl tracking-tight text-bone transition-opacity duration-300 hover:opacity-85"
        >
          Vault<span className="text-primary">.</span>
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => {
            const isActive = active === l.href;
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={go(l.href)}
                  data-magnetic
                  aria-current={isActive ? "true" : undefined}
                  className={`group relative inline-flex items-center gap-2 py-2 text-[0.6875rem] uppercase tracking-[0.26em] transition-colors duration-300 ${
                    isActive
                      ? "text-bone"
                      : "text-muted-foreground hover:text-bone"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`size-1 rounded-full bg-primary transition-all duration-300 ${
                      isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                    }`}
                  />
                  {l.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-1 h-px origin-left bg-primary/70 transition-transform duration-300 ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-4">
          <span
            aria-label="Scroll progress"
            className="catalog-num min-w-[3.25rem] text-right text-primary"
          >
            {String(pct).padStart(2, "0")}%
          </span>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-10 flex-col items-center justify-center gap-1.5 rounded-full border border-border text-bone transition-colors duration-300 hover:border-primary/60 md:hidden"
          >
            <span
              className={`block h-px w-4 bg-current transition-transform duration-300 ${
                menuOpen ? "translate-y-[3.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-px w-4 bg-current transition-transform duration-300 ${
                menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Progress hairline */}
      <div className="mx-auto mt-2.5 h-px w-[min(1120px,calc(100%-2rem))] bg-border/80">
        <div
          ref={bar}
          className="h-px origin-left scale-x-0 bg-primary/85 shadow-[0_0_12px_var(--halo)]"
        />
      </div>

      {/* Mobile exhibition index drawer */}
      {menuOpen && (
        <div className="glass mx-auto mt-3 max-w-[1180px] rounded-2xl p-5 md:hidden">
          <ul className="divide-y divide-border">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={go(l.href)}
                  className="flex min-h-[48px] items-center justify-between py-2"
                >
                  <span className="display text-2xl text-bone">{l.label}</span>
                  <span className="catalog-num text-primary">{l.num}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
