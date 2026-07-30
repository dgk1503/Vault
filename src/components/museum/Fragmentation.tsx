import { useEffect, useMemo, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

const GRID = 10; // 10 x 10 shards

/**
 * THE MOMENT — pinned, scrub-driven transformation.
 * The centerpiece monolith shatters into 100 shards, drifts through a
 * weightless dispersal, then reassembles into the Hall II plate.
 */
export function Fragmentation() {
  const root = useRef<HTMLDivElement>(null);

  const shards = useMemo(
    () =>
      Array.from({ length: GRID * GRID }, (_, i) => ({
        i,
        r: Math.floor(i / GRID),
        c: i % GRID,
      })),
    [],
  );

  useEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const { gsap } = setupGsap();

    const ctx = gsap.context(() => {
      const pieces = gsap.utils.toArray<HTMLElement>("[data-shard]");

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current!,
          start: "top top",
          end: "+=280%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      });

      tl.from("[data-moment-title]", { opacity: 0, duration: 0.4 }, 0)
        .to("[data-monolith]", { scale: 1.08, duration: 1 }, 0)
        .to(
          "[data-moment-title]",
          { opacity: 0, filter: "blur(12px)", duration: 0.5 },
          0.5,
        )
        .to(
          "[data-shard-layer]",
          { clipPath: "circle(160% at 50% 50%)", duration: 0.35 },
          0.55,
        )
        // dispersal

        .to(
          pieces,
          {
            x: () => gsap.utils.random(-52, 52) + "vw",
            y: () => gsap.utils.random(-40, 40) + "vh",
            z: () => gsap.utils.random(-800, 500),
            rotateX: () => gsap.utils.random(-110, 110),
            rotateY: () => gsap.utils.random(-110, 110),
            opacity: 0.9,
            duration: 1.6,
            stagger: { each: 0.004, from: "center", grid: [GRID, GRID] },
          },
          0.6,
        )
        .to("[data-shatter-flash]", { opacity: 0.9, duration: 0.2 }, 0.6)
        .to("[data-shatter-flash]", { opacity: 0, duration: 1 }, 0.85)
        // reassembly into the plate
        .to(
          pieces,
          {
            x: 0,
            y: 0,
            z: 0,
            rotateX: 0,
            rotateY: 0,
            opacity: 1,
            duration: 1.7,
            stagger: { each: 0.004, from: "edges", grid: [GRID, GRID] },
          },
          2.4,
        )
        .to(
          "[data-monolith]",
          { borderRadius: "2px", scale: 1, duration: 1.7 },
          2.4,
        )
        .to("[data-plate-mask]", { opacity: 1, duration: 1 }, 3.3)
        .from(
          "[data-plate-copy] > *",
          { yPercent: 130, opacity: 0, duration: 0.8, stagger: 0.12 },
          3.7,
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hall-ii"
      ref={root}
      className="relative flex min-h-svh items-center justify-center overflow-hidden px-6"
    >
      <p
        data-moment-title
        className="eyebrow absolute left-1/2 top-[16vh] z-20 -translate-x-1/2 text-center"
      >
        Exhibit 02 — The dissolution
      </p>

      <div
        data-shatter-flash
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-primary/30 opacity-0 blur-3xl"
      />

      <div
        data-monolith
        className="relative size-[82vw] max-w-[620px] md:size-[46vw]"
        style={{ perspective: "1400px", transformStyle: "preserve-3d" }}
      >
        <div
          data-shard-layer
          className="absolute inset-0"
          style={{
            clipPath: "circle(50% at 50% 50%)",
            transformStyle: "preserve-3d",
          }}
        >
          {shards.map((s) => (
            <div
              key={s.i}
              data-shard
              className="artifact-surface absolute will-change-transform"
              style={{
                width: `${100 / GRID}%`,
                height: `${100 / GRID}%`,
                left: `${(s.c * 100) / GRID}%`,
                top: `${(s.r * 100) / GRID}%`,
                backgroundSize: `${GRID * 100}% ${GRID * 100}%`,
                backgroundPosition: `${(s.c / (GRID - 1)) * 100}% ${(s.r / (GRID - 1)) * 100}%`,
                boxShadow: "none",
              }}
            />
          ))}
        </div>

        <div
          data-plate-mask
          className="absolute inset-0 flex items-end bg-background/88 p-6 opacity-0 backdrop-blur-[2px] md:p-10"
        >
          <div data-plate-copy className="space-y-3">
            <p className="eyebrow">Hall II</p>
            <h2 className="display text-[9vw] leading-none text-bone md:text-[3.4vw]">
              Reassembled
              <span className="italic text-primary"> light</span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              One hundred fragments of the centerpiece, dispersed and gathered
              again — the same matter, a wholly different object.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
