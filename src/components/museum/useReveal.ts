import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

/** Staggered reveal for text lines / children marked with [data-reveal]. */
export function useReveal<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const { gsap, ScrollTrigger } = setupGsap();
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      if (!items.length) return;
      gsap.set(items, { yPercent: 110, opacity: 0 });
      ScrollTrigger.create({
        trigger: ref.current!,
        start: "top 78%",
        once: true,
        onEnter: () =>
          gsap.to(items, {
            yPercent: 0,
            opacity: 1,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.09,
          }),
      });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
