import { useEffect, useRef } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

const ITEMS = [
  { text: "Objects of", accent: "quiet gravity" },
  { text: "Three halls,", accent: "one descent" },
  { text: "Cast from", accent: "light & time" },
  { text: "One hundred", accent: "reassembled shards" },
];

/** Restrained editorial marquee that responds subtly to scroll velocity. */
export function Marquee({
  reverse = false,
  subtle = false,
}: {
  reverse?: boolean;
  subtle?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !trackRef.current) return;
    const { gsap, ScrollTrigger } = setupGsap();

    let skewSetter = gsap.quickTo(trackRef.current, "skewX", {
      duration: 0.45,
      ease: "power3.out",
    });
    let xShift = gsap.quickTo(trackRef.current, "xPercent", {
      duration: 0.9,
      ease: "power3.out",
    });

    let offset = 0;
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const vel = Math.max(-1800, Math.min(1800, self.getVelocity()));
        const dir = reverse ? -1 : 1;
        skewSetter((vel / 1800) * -4.5 * dir);
        offset = Math.max(-12, Math.min(12, offset + (vel / 4500) * dir));
        xShift(offset);
      },
    });

    return () => {
      st.kill();
    };
  }, [reverse]);

  const sequence = [...ITEMS, ...ITEMS];

  return (
    <div
      aria-hidden
      className={`relative z-10 overflow-hidden border-y border-border ${
        subtle ? "py-5" : "py-7 md:py-9"
      }`}
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{
          animation: `marquee-loop ${subtle ? 52 : 42}s linear infinite ${
            reverse ? "reverse" : "normal"
          }`,
        }}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center gap-12 pr-12">
            {sequence.map((item, i) => (
              <div
                key={`${dup}-${i}`}
                className="flex shrink-0 items-center gap-12"
              >
                <span
                  className={`display whitespace-nowrap ${
                    subtle
                      ? "text-2xl text-bone/45 md:text-3xl"
                      : "text-3xl text-bone/80 md:text-5xl"
                  }`}
                >
                  {item.text}{" "}
                  <span className="text-primary/90">{item.accent}</span>
                </span>
                <span className="inline-block size-1.5 rotate-45 bg-primary/50" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
