import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

/** Hero: floating centerpiece artifact with engraved orbital ring, pointer depth & clip-safe editorial type. */
export function Hero({ ready = true }: { ready?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const artifactTilt = useRef<HTMLDivElement>(null);
  const hasEntered = useRef(false);

  // Ambient motion, scroll parallax, and subtle pointer depth
  useEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const { gsap } = setupGsap();

    const ctx = gsap.context(() => {
      gsap.to("[data-artifact]", {
        y: -22,
        duration: 6.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.to("[data-artifact-core]", {
        rotate: 360,
        duration: 78,
        ease: "none",
        repeat: -1,
      });
      gsap.to("[data-hero-parallax]", {
        yPercent: -14,
        opacity: 0.16,
        ease: "none",
        scrollTrigger: {
          trigger: root.current!,
          start: "top top",
          end: "bottom top",
          scrub: 0.65,
        },
      });
      gsap.to("[data-artifact-parallax]", {
        yPercent: 10,
        scale: 0.92,
        ease: "none",
        scrollTrigger: {
          trigger: root.current!,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, root);

    // Subtle pointer-reactive drift on the centerpiece (desktop fine pointers)
    let onMove: ((e: PointerEvent) => void) | undefined;
    if (
      artifactTilt.current &&
      window.matchMedia("(pointer: fine)").matches
    ) {
      const tx = gsap.quickTo(artifactTilt.current, "x", {
        duration: 1.4,
        ease: "power3.out",
      });
      const ty = gsap.quickTo(artifactTilt.current, "y", {
        duration: 1.4,
        ease: "power3.out",
      });
      const rr = gsap.quickTo(artifactTilt.current, "rotation", {
        duration: 1.6,
        ease: "power3.out",
      });

      onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        tx(nx * 28);
        ty(ny * 20);
        rr(nx * 3.5);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      if (onMove) window.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, []);

  // Lockstep entrance timeline synced to loader curtain lift
  useEffect(() => {
    if (!ready || hasEntered.current || !root.current) return;
    hasEntered.current = true;
    if (prefersReducedMotion()) return;
    const { gsap } = setupGsap();

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(
          "[data-hero-line] > span",
          { yPercent: 122, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.35, stagger: 0.1 },
          0.12,
        )
        .fromTo(
          "[data-hero-meta]",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 },
          0.32,
        )
        .fromTo(
          "[data-hero-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.25, ease: "expo.out" },
          0.45,
        )
        .fromTo(
          "[data-artifact]",
          { scale: 0.78, opacity: 0, filter: "blur(18px)" },
          { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.75 },
          0.08,
        );
    }, root);

    return () => ctx.revert();
  }, [ready]);

  const hiddenStyle =
    ready || prefersReducedMotion() ? undefined : { opacity: 0 };

  const enterHall = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector("#hall-i")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="top"
      ref={root}
      className="relative flex min-h-svh flex-col justify-between overflow-x-clip px-6 pb-12 pt-32 md:px-12 md:pb-14 md:pt-36"
    >
      <div className="my-auto w-full">
        <div
          data-hero-parallax
          className="relative z-10 mx-auto w-full max-w-[1180px]"
        >
          <div
            data-hero-meta
            style={hiddenStyle}
            className="mb-8 flex flex-wrap items-center gap-4 md:mb-10"
          >
            <span className="inline-block h-px w-8 bg-primary/70" />
            <p className="eyebrow">Permanent collection · Est. MMXXVI</p>
            <span className="catalog-num hidden text-primary/75 sm:inline">
              ARC // 001
            </span>
          </div>

          <h1 className="display max-w-[14ch] text-[clamp(3.6rem,14.5vw,9.2rem)] leading-[0.94] text-bone md:leading-[0.92]">
            <span data-hero-line className="mask-line">
              <span className="block" style={hiddenStyle}>
                Objects of
              </span>
            </span>
            <span data-hero-line className="mask-line">
              <span className="block text-primary" style={hiddenStyle}>
                quiet
              </span>
            </span>
            <span data-hero-line className="mask-line">
              <span className="block" style={hiddenStyle}>
                gravity
              </span>
            </span>
          </h1>

          <div
            data-hero-rule
            className="mt-10 h-px w-full max-w-xl origin-left bg-gradient-to-r from-border-strong via-border to-transparent md:mt-14"
            style={hiddenStyle}
          />

          <div className="mt-8 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="space-y-6">
              <p
                data-hero-meta
                style={hiddenStyle}
                className="max-w-sm text-sm leading-relaxed text-muted-foreground md:text-[0.9375rem]"
              >
                A digital museum of singular artifacts. Three halls, one
                continuous descent. Scroll to move through the collection.
              </p>

              <div data-hero-meta style={hiddenStyle}>
                <a
                  href="#hall-i"
                  onClick={enterHall}
                  data-magnetic
                  data-cursor="Enter"
                  className="btn-plinth px-7 py-3.5 text-xs uppercase tracking-[0.22em]"
                >
                  <span>Enter the exhibition</span>
                  <span aria-hidden className="text-sm leading-none">
                    ↓
                  </span>
                </a>
              </div>
            </div>

            <div
              data-hero-meta
              style={hiddenStyle}
              className="eyebrow flex items-center gap-4 self-start sm:self-end"
            >
              <span
                aria-hidden
                className="relative inline-block h-11 w-px overflow-hidden bg-border-strong"
              >
                <span className="absolute inset-x-0 top-0 h-4 bg-primary motion-safe:animate-[scroll-drop_2.2s_var(--ease-museum)_infinite]" />
              </span>
              <span>Scroll to enter</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom archival coordinate strip */}
      <div
        data-hero-meta
        style={hiddenStyle}
        className="relative z-10 mx-auto mt-10 flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-4 border-t border-border pt-5"
      >
        <div className="flex flex-wrap items-center gap-6">
          <span className="catalog-num">03 Halls</span>
          <span className="catalog-num">100 Fragments</span>
          <span className="catalog-num hidden sm:inline">
            Continuous Descent
          </span>
        </div>
        <span className="catalog-num text-muted-foreground">
          Edition 01 · 2026
        </span>
      </div>

      {/* Sculptural centerpiece artifact */}
      <div
        data-artifact-parallax
        aria-hidden
        className="pointer-events-none absolute right-[-22vw] top-1/2 z-0 -translate-y-1/2 sm:right-[-10vw] md:right-[2vw] lg:right-[5vw]"
      >
        <div ref={artifactTilt}>
          <div
            data-artifact
            style={hiddenStyle}
            className="relative size-[84vw] max-w-[600px] md:size-[42vw] lg:size-[39vw]"
          >
            {/* Outer warm ambient glow */}
            <div className="absolute inset-[-14%] rounded-full bg-primary/[0.09] blur-[70px]" />

            {/* Rotating conic/radial luminous core */}
            <div
              data-artifact-core
              className="artifact-surface absolute inset-[6%] rounded-full opacity-85 [mask-image:radial-gradient(circle,black_36%,transparent_72%)]"
            />

            {/* Delicate geometric axis crosshair */}
            <div className="absolute inset-x-[4%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-bone/18 to-transparent" />
            <div className="absolute inset-y-[4%] left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-bone/18 to-transparent" />

            {/* Concentric sculptural orbital rings */}
            <div className="absolute inset-[14%] rounded-full border border-bone/15 shadow-[inset_0_1px_0_oklch(0.945_0.009_85/0.14)]" />
            <div className="absolute inset-[27%] rounded-full border border-primary/30" />
            <div className="absolute inset-[40%] rounded-full border border-bone/12" />

            {/* Central jewel node */}
            <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/90 shadow-[0_0_24px_4px_var(--halo)]" />

            {/* Rotating engraved circular inscription */}
            <svg
              viewBox="0 0 400 400"
              className="absolute inset-0 size-full text-bone/35 motion-safe:animate-[orbit-slow_64s_linear_infinite]"
            >
              <defs>
                <path
                  id="vault-orbit-ring"
                  d="M 200, 200 m -176, 0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0"
                />
              </defs>
              <circle
                cx="200"
                cy="200"
                r="176"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeDasharray="2 8"
              />
              <text
                fill="currentColor"
                fontSize="8.5"
                letterSpacing="4.6"
                className="uppercase"
              >
                <textPath href="#vault-orbit-ring" startOffset="0%">
                  PERMANENT COLLECTION • EST. MMXXVI • THREE HALLS • SINGULAR
                  ARTIFACTS •
                </textPath>
              </text>
            </svg>

            {/* Counter-rotating subtle dashed arc */}
            <svg
              viewBox="0 0 400 400"
              className="absolute inset-[10%] size-[80%] text-primary/40 motion-safe:animate-[orbit-reverse_48s_linear_infinite]"
            >
              <circle
                cx="200"
                cy="200"
                r="188"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.75"
                strokeDasharray="48 160 12 80"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
