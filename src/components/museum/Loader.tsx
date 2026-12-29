import { useEffect, useRef, useState } from "react";
import { setupGsap, prefersReducedMotion } from "../../lib/anim";

export function Loader({
  onReveal,
  onDone,
}: {
  onReveal?: () => void;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const meta = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const { gsap } = setupGsap();
    const state = { v: 0 };

    if (prefersReducedMotion()) {
      onReveal?.();
      setGone(true);
      onDone();
      return;
    }

    let exitTl: gsap.core.Timeline | undefined;
    const finish = () => {
      const targets = [
        num.current,
        bar.current,
        meta.current,
        caption.current,
      ].filter((el): el is HTMLElement => el !== null);
      if (!root.current || !targets.length) return;
      onReveal?.();
      exitTl = gsap
        .timeline({
          defaults: { ease: "expo.inOut" },
          onComplete: () => {
            setGone(true);
            onDone();
          },
        })
        .to(targets, {
          opacity: 0,
          y: -18,
          duration: 0.55,
          stagger: 0.03,
        })
        .to(root.current, { yPercent: -100, duration: 1.05 }, "-=0.22");
    };

    const tl = gsap.to(state, {
      v: 100,
      duration: 1.35,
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
      exitTl?.kill();
    };
  }, [onDone, onReveal]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[90] flex flex-col justify-between bg-background px-6 py-8 md:px-12 md:py-10"
      role="status"
      aria-label="Loading exhibition"
    >
      <div
        ref={meta}
        className="flex items-center justify-between border-b border-border pb-5"
      >
        <span className="eyebrow">
          Vault <span className="text-primary">·</span> Digital Museum
        </span>
        <span className="catalog-num hidden sm:inline">
          Permanent Collection · MMXXVI
        </span>
      </div>

      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="overflow-visible">
          <span
            ref={num}
            className="display block text-[22vw] leading-[0.95] tabular-nums text-bone md:text-[11vw]"
          >
            000
          </span>
        </div>
        <div ref={caption} className="max-w-xs space-y-2 pb-2 md:text-right">
          <p className="eyebrow text-primary">Preparing the halls</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Three architectural rooms calibrated for one continuous scroll.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-px w-full bg-border">
          <div
            ref={bar}
            className="h-px origin-left scale-x-0 bg-primary shadow-[0_0_16px_var(--halo)]"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="catalog-num">ARC-2026 // 001–003</span>
          <span className="catalog-num">Edition 1 of 1</span>
        </div>
      </div>
    </div>
  );
}
