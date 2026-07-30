import { useEffect, useRef, useState } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

const LINKS = [
  { label: "Hall I", href: "#hall-i" },
  { label: "Hall II", href: "#hall-ii" },
  { label: "Hall III", href: "#hall-iii" },
  { label: "Visit", href: "#visit" },
];

/** Glass navigation + minimalist scroll progress indicator. */
export function Nav() {
  const bar = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      setPct(Math.round(p * 100));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap } = setupGsap();
    gsap.from("[data-nav]", {
      y: -24,
      opacity: 0,
      duration: 1.2,
      delay: 3.2,
      ease: "expo.out",
    });
  }, []);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header data-nav className="fixed inset-x-0 top-0 z-50">
      <nav className="glass mx-auto mt-4 flex w-[min(1180px,94vw)] items-center justify-between rounded-full px-5 py-3">
        <a
          href="#top"
          onClick={go("#top")}
          data-magnetic
          className="display text-lg tracking-tight text-bone"
        >
          Vault<span className="text-primary">.</span>
        </a>
        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={go(l.href)}
                data-magnetic
                className="eyebrow transition-colors duration-300 hover:text-bone"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="eyebrow tabular-nums text-primary">
          {String(pct).padStart(2, "0")}%
        </span>
      </nav>
      <div className="mx-auto mt-3 h-px w-[min(1180px,94vw)] bg-border">
        <div ref={bar} className="h-px origin-left scale-x-0 bg-primary/80" />
      </div>
    </header>
  );
}
