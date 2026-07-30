import { useEffect, useRef, useState } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

/** Cinematic loader: counter + curtain reveal, resolves once assets are ready. */
export function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const { gsap } = setupGsap();
    const state = { v: 0 };
    const finish = () => {
      if (prefersReducedMotion()) {
        setGone(true);
        onDone();
        return;
      }
      gsap
        .timeline({
          defaults: { ease: "expo.inOut" },
          onComplete: () => {
            setGone(true);
            onDone();
          },
        })
        .to([num.current, bar.current], { opacity: 0, y: -16, duration: 0.7 })
        .to(root.current, { yPercent: -100, duration: 1.25 }, "-=0.25");
    };

    const tl = gsap.to(state, {
      v: 100,
      duration: 2.2,
      ease: "power2.inOut",
      onUpdate: () => {
        const v = Math.round(state.v);
        if (num.current) num.current.textContent = String(v).padStart(3, "0");
        if (bar.current)
          bar.current.style.transform = `scaleX(${state.v / 100})`;
      },
      onComplete: finish,
    });

    return () => {
      tl.kill();
    };
  }, [onDone]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[90] flex flex-col justify-between bg-background px-6 py-8 md:px-12"
      role="status"
      aria-label="Loading exhibition"
    >
      <span className="eyebrow">Vault — Digital Museum</span>
      <div className="flex items-end justify-between gap-6">
        <span
          ref={num}
          className="display text-[18vw] leading-none text-bone md:text-[10vw]"
        >
          000
        </span>
        <span className="eyebrow mb-3 hidden md:block">
          Preparing the halls
        </span>
      </div>
      <div className="h-px w-full bg-border">
        <div ref={bar} className="h-px origin-left scale-x-0 bg-primary" />
      </div>
    </div>
  );
}
