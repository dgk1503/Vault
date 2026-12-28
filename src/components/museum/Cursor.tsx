import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!dot.current || !ring.current) return;

    document.body.classList.add("custom-cursor-active");
    const { gsap } = setupGsap();
    const d = dot.current;
    const r = ring.current;
    const l = label.current;

    const dx = gsap.quickTo(d, "x", { duration: 0.1, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.1, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.42, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.42, ease: "power3" });

    let magnet: HTMLElement | null = null;
    let activeInteractive: HTMLElement | null = null;

    const move = (e: PointerEvent) => {
      let x = e.clientX;
      let y = e.clientY;

      if (magnet) {
        const b = magnet.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        x = cx + (x - cx) * 0.42;
        y = cy + (y - cy) * 0.42;
        gsap.to(magnet, {
          x: (e.clientX - cx) * 0.16,
          y: (e.clientY - cy) * 0.2,
          duration: 0.5,
          ease: "power3.out",
        });
      }

      dx(x);
      dy(y);
      rx(x);
      ry(y);
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const el = target.closest<HTMLElement>(
        "a, button, [data-magnetic], [data-cursor]",
      );
      if (!el || el === activeInteractive) return;
      activeInteractive = el;

      if (el.hasAttribute("data-magnetic")) magnet = el;

      const cursorText = el.dataset.cursor;
      r.dataset.active = "true";
      if (cursorText && l) {
        l.textContent = cursorText;
        r.dataset.labeled = "true";
      } else if (l) {
        l.textContent = "";
        delete r.dataset.labeled;
      }
    };

    const onOut = (e: PointerEvent) => {
      if (!activeInteractive) return;
      const related = e.relatedTarget as Node | null;
      if (related && activeInteractive.contains(related)) return;

      if (magnet) {
        gsap.to(magnet, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
        });
      }
      magnet = null;
      activeInteractive = null;
      delete r.dataset.active;
      delete r.dataset.labeled;
      if (l) l.textContent = "";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block"
    >
      <div
        ref={ring}
        data-cursor-ring
        className="absolute left-0 top-0 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-bone/35 transition-[width,height,background-color,border-color,box-shadow] duration-300 ease-[var(--ease-museum)] data-[active]:size-12 data-[active]:border-primary/75 data-[active]:bg-primary/10 data-[active]:shadow-[0_0_36px_-6px_var(--halo)] data-[labeled]:size-[4.5rem] data-[labeled]:border-primary data-[labeled]:bg-background/85 data-[labeled]:backdrop-blur-md"
      >
        <span
          ref={label}
          className="text-[0.5625rem] font-medium uppercase tracking-[0.22em] text-primary opacity-0 transition-opacity duration-200 [[data-labeled]_&]:opacity-100"
        />
      </div>
      <div
        ref={dot}
        className="absolute left-0 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
      />
    </div>
  );
}
