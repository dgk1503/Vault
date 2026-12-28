/** Ambient background: drifting museum caustics, subtle architectural rails, vignette & grain. */
export function Atmosphere() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Drifting ambient light pools */}
      <div className="absolute -left-48 top-[-12%] size-[54vw] rounded-full bg-primary/[0.09] blur-[150px] motion-safe:animate-[drift-a_28s_ease-in-out_infinite]" />
      <div className="absolute -right-48 top-[42%] size-[48vw] rounded-full bg-accent/[0.08] blur-[160px] motion-safe:animate-[drift-b_36s_ease-in-out_infinite]" />
      <div className="absolute bottom-[-22%] left-1/3 size-[42vw] rounded-full bg-bone/[0.035] blur-[140px] motion-safe:animate-[drift-a_44s_ease-in-out_infinite_reverse]" />

      {/* Subtle architectural margin guides */}
      <div className="mx-auto hidden h-full w-full max-w-[1360px] justify-between px-6 md:flex md:px-12">
        <div className="h-full w-px bg-gradient-to-b from-transparent via-bone/[0.045] to-transparent" />
        <div className="h-full w-px bg-gradient-to-b from-transparent via-bone/[0.045] to-transparent" />
      </div>

      {/* Film grain & gallery vignette */}
      <div className="grain-layer absolute inset-0 opacity-[0.11] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_38%,var(--background)_100%)]" />
    </div>
  );
}
