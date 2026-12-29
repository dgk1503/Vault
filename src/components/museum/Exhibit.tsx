import { useEffect, useMemo, useRef } from "react";
import { useReveal } from "./useReveal";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

export interface ExhibitProps {
  id: string;
  index: string;
  roman?: string;
  accession?: string;
  title: string;
  accent?: string;
  body: string;
  meta: { label: string; value: string }[];
  align?: "left" | "right";
  variant?: "centerpiece" | "dispersal";
}

function CenterpieceSpecimen() {
  const ticks = useMemo(() => Array.from({ length: 36 }, (_, i) => i * 10), []);
  return (
    <div className="relative flex aspect-[4/5] w-full items-center justify-center p-8">
      {/* Subtle radial pool */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,oklch(0.795_0.118_72/0.16),transparent_64%)]" />

      {/* Concentric astrolabe SVG */}
      <svg
        viewBox="0 0 360 360"
        className="relative z-10 w-[82%] max-w-[340px] text-bone/60"
      >
        {/* Outer degree dial */}
        <circle
          cx="180"
          cy="180"
          r="152"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.75"
        />
        <g className="origin-center motion-safe:animate-[orbit-slow_90s_linear_infinite]">
          {ticks.map((deg) => {
            const major = deg % 30 === 0;
            const rad = (deg * Math.PI) / 180;
            const r1 = major ? 138 : 145;
            const r2 = 152;
            return (
              <line
                key={deg}
                x1={(180 + Math.cos(rad) * r1).toFixed(2)}
                y1={(180 + Math.sin(rad) * r1).toFixed(2)}
                x2={(180 + Math.cos(rad) * r2).toFixed(2)}
                y2={(180 + Math.sin(rad) * r2).toFixed(2)}
                stroke={major ? "var(--primary)" : "currentColor"}
                strokeOpacity={major ? 0.72 : 0.25}
                strokeWidth={major ? 1.1 : 0.75}
              />
            );
          })}
        </g>

        {/* Crosshairs */}
        <line
          x1="180"
          y1="20"
          x2="180"
          y2="340"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeDasharray="3 7"
        />
        <line
          x1="20"
          y1="180"
          x2="340"
          y2="180"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeDasharray="3 7"
        />

        {/* Elliptical inclined orbits */}
        <ellipse
          cx="180"
          cy="180"
          rx="116"
          ry="44"
          fill="none"
          stroke="var(--primary)"
          strokeOpacity="0.45"
          strokeWidth="0.85"
          transform="rotate(-24 180 180)"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="116"
          ry="44"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.75"
          transform="rotate(34 180 180)"
        />

        {/* Inner lens core */}
        <circle
          cx="180"
          cy="180"
          r="56"
          fill="url(#specimen-core)"
          stroke="currentColor"
          strokeOpacity="0.26"
          strokeWidth="0.85"
        />
        <circle cx="180" cy="180" r="3.5" fill="var(--primary)" />

        <defs>
          <radialGradient id="specimen-core" cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="oklch(0.94 0.04 85 / 0.85)" />
            <stop offset="45%" stopColor="oklch(0.795 0.118 72 / 0.28)" />
            <stop offset="100%" stopColor="oklch(0.16 0.01 285 / 0.88)" />
          </radialGradient>
        </defs>
      </svg>

      {/* Plinth corner coordinates */}
      <span className="catalog-num absolute left-5 top-5 text-primary/75">
        FIG. 01
      </span>
      <span className="catalog-num absolute right-5 top-5">0° to 360°</span>
      <span className="catalog-num absolute bottom-5 left-5">
        Suspended Plane
      </span>
      <span className="catalog-num absolute bottom-5 right-5 text-muted-foreground">
        1:1 Scale
      </span>
    </div>
  );
}

function DispersalSpecimen() {
  const dots = useMemo(
    () =>
      Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10);
        const c = i % 10;
        const seed = Math.sin(i * 12.9898) * 43758.5453;
        const frac = seed - Math.floor(seed);
        return {
          i,
          r,
          c,
          accent: frac > 0.84,
          dim: frac < 0.24,
        };
      }),
    [],
  );

  return (
    <div className="relative flex aspect-[4/5] w-full flex-col justify-between p-6 md:p-8">
      <div className="flex items-center justify-between">
        <span className="catalog-num text-primary/75">FIG. 03</span>
        <span className="catalog-num">10 × 10 Matrix</span>
      </div>

      <div className="my-auto grid grid-cols-10 gap-2.5 px-2 py-6 sm:gap-3.5">
        {dots.map((d) => (
          <div
            key={d.i}
            className="flex aspect-square items-center justify-center"
          >
            <span
              className={`block transition-transform duration-500 ${
                d.accent
                  ? "size-2.5 rotate-45 bg-primary shadow-[0_0_16px_var(--halo)]"
                  : d.dim
                    ? "size-1 rounded-full bg-bone/20"
                    : "size-1.5 rounded-full bg-bone/65"
              }`}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="catalog-num">100 Returned</span>
        <span className="catalog-num text-muted-foreground">Still State</span>
      </div>
    </div>
  );
}

/** Reusable exhibit hall: editorial type, sculptural specimen plinth, staggered reveals & parallax numeral. */
export function Exhibit({
  id,
  index,
  roman,
  accession,
  title,
  accent,
  body,
  meta,
  align = "left",
  variant = "centerpiece",
}: ExhibitProps) {
  const ref = useReveal<HTMLElement>();
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current || !watermarkRef.current) return;
    const { gsap } = setupGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        watermarkRef.current,
        { yPercent: 18 },
        {
          yPercent: -18,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current!,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [ref]);

  const handleSpot = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    frameRef.current.style.setProperty("--mx", `${x}%`);
    frameRef.current.style.setProperty("--my", `${y}%`);
  };

  return (
    <section
      id={id}
      ref={ref}
      className="relative flex min-h-svh items-center overflow-x-clip px-6 py-28 md:px-12 md:py-36"
    >
      {/* Subtle architectural giant Roman numeral */}
      {roman && (
        <span
          ref={watermarkRef}
          aria-hidden
          className={`display pointer-events-none absolute top-1/2 -z-10 -translate-y-1/2 select-none text-[52vw] leading-none text-bone/[0.025] md:text-[34vw] ${
            align === "right" ? "left-6 md:left-12" : "right-6 md:right-12"
          }`}
        >
          {roman}
        </span>
      )}

      <div
        className={`mx-auto grid w-full max-w-[1180px] items-center gap-14 md:grid-cols-12 md:gap-16 ${
          align === "right" ? "md:[direction:rtl]" : ""
        }`}
      >
        {/* Editorial narrative column */}
        <div className="md:col-span-7 md:[direction:ltr]">
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <span className="mask-line">
              <span data-reveal className="eyebrow block">
                {index}
              </span>
            </span>
            {accession && (
              <span data-reveal-fade className="catalog-num text-primary/75">
                {accession}
              </span>
            )}
          </div>

          <h2 className="display text-[clamp(2.9rem,12vw,5.9rem)] leading-[0.96] text-bone">
            <span className="mask-line">
              <span data-reveal className="block">
                {title}
              </span>
            </span>
            {accent && (
              <span className="mask-line">
                <span data-reveal className="block text-primary">
                  {accent}
                </span>
              </span>
            )}
          </h2>

          <div className="mt-8 max-w-md">
            <span className="mask-line">
              <p
                data-reveal
                className="text-sm leading-relaxed text-muted-foreground md:text-[0.9375rem]"
              >
                {body}
              </p>
            </span>
          </div>

          <dl className="mt-10 max-w-md">
            <div data-reveal-line className="h-px w-full bg-border-strong" />
            {meta.map((m) => (
              <div key={m.label}>
                <div className="flex items-baseline justify-between gap-6 py-4 transition-colors duration-300 hover:text-primary">
                  <dt className="eyebrow">{m.label}</dt>
                  <dd className="text-sm tabular-nums text-bone">{m.value}</dd>
                </div>
                <div data-reveal-line className="h-px w-full bg-border" />
              </div>
            ))}
          </dl>
        </div>

        {/* Sculptural specimen plinth column */}
        <div
          data-reveal-fade
          className="md:col-span-5 md:[direction:ltr]"
        >
          <div
            ref={frameRef}
            onPointerMove={handleSpot}
            data-cursor="Inspect"
            className="specimen-frame group rounded-[6px] transition-colors duration-500 hover:border-border-primary"
          >
            {/* Pointer spotlight sheen */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), oklch(0.795 0.118 72 / 0.11), transparent 65%)",
              }}
            />
            {variant === "dispersal" ? (
              <DispersalSpecimen />
            ) : (
              <CenterpieceSpecimen />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
