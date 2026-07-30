/** Ambient background: soft drifting lights, vignette and film grain. */
export function Atmosphere() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute -left-40 top-[-10%] size-[52vw] rounded-full bg-primary/10 blur-[140px] motion-safe:animate-[drift-a_26s_ease-in-out_infinite]" />
      <div className="absolute -right-40 top-[45%] size-[46vw] rounded-full bg-accent/10 blur-[150px] motion-safe:animate-[drift-b_34s_ease-in-out_infinite]" />
      <div className="absolute bottom-[-20%] left-1/3 size-[40vw] rounded-full bg-bone/[0.04] blur-[130px] motion-safe:animate-[drift-a_40s_ease-in-out_infinite_reverse]" />
      <div className="grain-layer absolute inset-0 opacity-[0.14] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,var(--background)_100%)]" />
      <style>{`
        @keyframes drift-a { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(6vw,4vh,0)} }
        @keyframes drift-b { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(-7vw,-5vh,0)} }
      `}</style>
    </div>
  );
}
