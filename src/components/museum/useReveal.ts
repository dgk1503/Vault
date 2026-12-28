import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

export function useReveal<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const { gsap, ScrollTrigger } = setupGsap();
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const lines = gsap.utils.toArray<HTMLElement>("[data-reveal-line]");
      const fades = gsap.utils.toArray<HTMLElement>("[data-reveal-fade]");

      if (items.length) gsap.set(items, { yPercent: 118, opacity: 0 });
      if (lines.length)
        gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
      if (fades.length) gsap.set(fades, { opacity: 0, y: 24 });

      ScrollTrigger.create({
        trigger: ref.current!,
        start: "top 76%",
        once: true,
        onEnter: () => {
          if (items.length) {
            gsap.to(items, {
              yPercent: 0,
              opacity: 1,
              duration: 1.25,
              ease: "expo.out",
              stagger: 0.08,
            });
          }
          if (lines.length) {
            gsap.to(lines, {
              scaleX: 1,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.07,
              delay: 0.15,
            });
          }
          if (fades.length) {
            gsap.to(fades, {
              opacity: 1,
              y: 0,
              duration: 1.2,
              ease: "expo.out",
              stagger: 0.1,
              delay: 0.18,
            });
          }
        },
      });
    }, ref);
    return () => ctx.revert();
  }, deps);

  return ref;
}
