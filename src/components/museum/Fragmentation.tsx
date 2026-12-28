import { useEffect, useMemo, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

const GRID = 10;

const PHASES = [
  "01 · INTACT",
  "02 · DISPERSAL",
  "03 · REASSEMBLY",
  "04 · PLATE",
];

export function Fragmentation() {
  const root = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p})`;
            }
            if (phaseRef.current) {
              const idx =
                p < 0.22 ? 0 : p < 0.56 ? 1 : p < 0.82 ? 2 : 3;
              const next = PHASES[idx];
              if (phaseRef.current.textContent !== next) {
                phaseRef.current.textContent = next;
              }
            }
          },
        },
      });

      tl.from("[data-moment-title]", { opacity: 0, duration: 0.4 }, 0)
        .to("[data-monolith]", { scale: 1.06, duration: 1 }, 0)
        .to(
          "[data-moment-title]",
          { opacity: 0, filter: "blur(10px)", duration: 0.5 },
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
            x: () => gsap.utils.random(-50, 50) + "vw",
            y: () => gsap.utils.random(-38, 38) + "vh",
            z: () => gsap.utils.random(-760, 480),
            rotateX: () => gsap.utils.random(-110, 110),
            rotateY: () => gsap.utils.random(-110, 110),
            opacity: 0.92,
            duration: 1.6,
            stagger: { each: 0.004, from: "center", grid: [GRID, GRID] },
          },
          0.6,
        )
        .to("[data-shatter-flash]", { opacity: 0.72, duration: 0.22 }, 0.6)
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
          { borderRadius: "6px", scale: 1, duration: 1.7 },
          2.4,
        )
        .to("[data-plate-mask]", { opacity: 1, duration: 1 }, 3.3)
        .from(
          "[data-plate-copy] [data-plate-item]",
          { yPercent: 122, opacity: 0, duration: 0.8, stagger: 0.1 },
          3.65,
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
      {/* Top archival title */}
      <div
        data-moment-title
        className="absolute left-1/2 top-[15vh] z-20 flex -translate-x-1/2 flex-col items-center gap-3 text-center"
      >
        <p className="eyebrow">Exhibit 02 · The dissolution</p>
        <span className="catalog-num text-primary/75">ARC // 002</span>
      </div>

      {/* Subtle rotating containment ring */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[92vw] max-w-[740px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-bone/[0.08] md:size-[54vw] motion-safe:animate-[orbit-slow_110s_linear_infinite]"
      />

      {/* Warm shatter bloom */}
      <div
        data-shatter-flash
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-primary/25 opacity-0 blur-3xl"
      />

      <div
        data-monolith
        className="relative size-[82vw] max-w-[600px] md:size-[44vw]"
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
              className="artifact-surface absolute border border-bone/[0.06] will-change-transform"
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

        {/* Reassembled exhibition plate */}
        <div
          data-plate-mask
          className="glass absolute inset-0 flex flex-col justify-between rounded-[6px] bg-background/86 p-6 opacity-0 md:p-10"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="catalog-num text-primary/80">Accession 002</span>
            <span className="catalog-num">100 Fragments</span>
          </div>

          <div data-plate-copy className="space-y-4">
            <span className="mask-line">
              <p data-plate-item className="eyebrow">
                Hall II · Final State
              </p>
            </span>
            <h2 className="display text-[clamp(2.2rem,8.5vw,3.6rem)] leading-[0.98] text-bone">
              <span className="mask-line">
                <span data-plate-item className="block">
                  Reassembled{" "}
                  <span className="text-primary">light</span>
                </span>
              </span>
            </h2>
            <span className="mask-line">
              <p
                data-plate-item
                className="max-w-md text-sm leading-relaxed text-muted-foreground"
              >
                One hundred fragments of the centerpiece, dispersed and gathered
                again: the same matter, a wholly different object.
              </p>
            </span>
          </div>
        </div>
      </div>

      {/* Live scroll phase readout */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 mx-auto flex w-full max-w-[1180px] items-center justify-between gap-6 px-6 md:bottom-10 md:px-12">
        <span ref={phaseRef} className="catalog-num text-primary">
          {PHASES[0]}
        </span>
        <div className="h-px flex-1 max-w-[180px] bg-border">
          <div
            ref={progressBarRef}
            className="h-px origin-left scale-x-0 bg-primary/80"
          />
        </div>
      </div>
    </section>
  );
}
