/** The avtomobilebi wordmark: the name over a blue road line. In the header
 * on a photo (the `over:` variant) it turns white. */
export function Logo({ size = 24, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <span className="inline-flex flex-col" style={{ gap: size * 0.05 }} aria-label="avtomobilebi.ge" role="img">
      <span
        className={`font-bold leading-none ${dark ? "text-white" : "text-ink over:text-white"}`}
        style={{ fontSize: size, letterSpacing: size * -0.02 }}
      >
        avtomobilebi
      </span>
      <svg aria-hidden="true" width="100%" height={Math.round(size * 0.36)} viewBox="0 0 230 16" preserveAspectRatio="none">
        <path
          d="M4 10 C60 2 150 2 222 10"
          fill="none"
          className={dark ? "stroke-[#93b4f6]" : "stroke-[#2563eb] over:stroke-[#93b4f6]"}
          strokeWidth={Math.max(3, Math.round(size * 0.13))}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
