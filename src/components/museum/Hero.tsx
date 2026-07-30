import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

/** Hero: floating centerpiece artifact with slow ambient motion + parallax. */
export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const { gsap } = setupGsap();
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 3.1, defaults: { ease: "expo.out" } })
        .from("[data-hero-line] > span", {
          yPercent: 115,
          duration: 1.5,
          stagger: 0.12,
        })
        .from(
          "[data-hero-meta]",
          { opacity: 0, y: 20, duration: 1.2, stagger: 0.1 },
          "-=1.1",
        )
        .from(
          "[data-artifact]",
          { scale: 0.72, opacity: 0, filter: "blur(24px)", duration: 2 },
          "-=1.6",
        );

      gsap.to("[data-artifact]", {
        y: -26,
        rotate: 4,
        duration: 7,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.to("[data-artifact-core]", {
        rotate: 360,
        duration: 90,
        ease: "none",
        repeat: -1,
      });
      gsap.to("[data-hero-parallax]", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: root.current!,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={root}
      className="relative flex min-h-svh flex-col justify-center overflow-hidden px-6 pt-28 md:px-12"
    >
      <div
        data-hero-parallax
        className="relative z-10 mx-auto w-full max-w-[1180px]"
      >
        <p data-hero-meta className="eyebrow mb-8">
          Permanent collection — Est. MMXXVI
        </p>
        <h1 className="display text-[15vw] leading-[0.86] text-bone md:text-[9.5vw]">
          <span data-hero-line className="block overflow-hidden">
            <span className="block">Objects of</span>
          </span>
          <span data-hero-line className="block overflow-hidden">
            <span className="block italic text-primary">quiet</span>
          </span>
          <span data-hero-line className="block overflow-hidden">
            <span className="block">gravity</span>
          </span>
        </h1>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-8">
          <p
            data-hero-meta
            className="max-w-sm text-sm leading-relaxed text-muted-foreground"
          >
            A digital museum of singular artifacts. Three halls, one continuous
            descent — scroll to move through the collection.
          </p>
          <div data-hero-meta className="eyebrow flex items-center gap-3">
            <span className="inline-block h-8 w-px animate-pulse bg-primary/70" />
            Scroll to enter
          </div>
        </div>
      </div>

      {/* Centerpiece artifact */}
      <div
        data-artifact
        className="pointer-events-none absolute right-[-12vw] top-1/2 z-0 -translate-y-1/2 md:right-[4vw]"
      >
        <div className="relative size-[74vw] max-w-[560px] md:size-[38vw]">
          <div
            data-artifact-core
            className="artifact-surface absolute inset-0 rounded-full opacity-80 [mask-image:radial-gradient(circle,black_38%,transparent_71%)]"
          />
          <div className="absolute inset-[18%] rounded-full border border-bone/15" />
          <div className="absolute inset-[32%] rounded-full border border-primary/25" />
        </div>
      </div>
    </section>
  );
}
