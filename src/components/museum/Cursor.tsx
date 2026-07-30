import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const { gsap } = setupGsap();
    const d = dot.current!;
    const r = ring.current!;

    const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
    const rot = gsap.quickTo(r, "rotation", { duration: 0.3, ease: "power3" });
    const sx = gsap.quickTo(r, "scaleX", { duration: 0.4, ease: "power3" });
    const sy = gsap.quickTo(r, "scaleY", { duration: 0.4, ease: "power3" });

    let px = 0;
    let py = 0;
    let magnet: HTMLElement | null = null;

    const move = (e: PointerEvent) => {
      let x = e.clientX;
      let y = e.clientY;

      if (magnet) {
        const b = magnet.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        x = cx + (x - cx) * 0.35;
        y = cy + (y - cy) * 0.35;
        gsap.to(magnet, {
          x: (e.clientX - cx) * 0.22,
          y: (e.clientY - cy) * 0.28,
          duration: 0.6,
          ease: "power3.out",
        });
      }

      const vx = x - px;
      const vy = y - py;
      px = x;
      py = y;

      const speed = Math.min(Math.hypot(vx, vy), 60);
      const stretch = speed / 260;
      rot(((Math.atan2(vy, vx) * 180) / Math.PI) as never);
      sx(1 + stretch);
      sy(1 - stretch * 0.6);

      dx(x);
      dy(y);
      rx(x);
      ry(y);
    };

    const enter = (e: Event) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-magnetic]",
      );
      if (t) magnet = t;
      r.dataset.active = "true";
    };
    const leave = () => {
      if (magnet)
        gsap.to(magnet, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1,0.4)",
        });
      magnet = null;
      delete r.dataset.active;
    };

    const targets = () =>
      document.querySelectorAll<HTMLElement>(
        "a, button, [data-magnetic], [data-cursor]",
      );
    targets().forEach((el) => {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
    });

    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      targets().forEach((el) => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
      });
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
        className="absolute -left-5 -top-5 size-10 rounded-full border border-bone/40 transition-[background-color,border-color,opacity] duration-300 data-[active]:border-primary/70 data-[active]:bg-primary/10 data-[active]:shadow-[0_0_40px_-4px_var(--halo)]"
      />
      <div
        ref={dot}
        className="absolute -left-[3px] -top-[3px] size-1.5 rounded-full bg-primary"
      />
    </div>
  );
}
