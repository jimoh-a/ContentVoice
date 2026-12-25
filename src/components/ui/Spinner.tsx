export function Spinner({ size = 20, label = "Working" }: { size?: number; label?: string }) {
  return (
    <svg className="spin" width={size} height={size} viewBox="0 0 24 24" aria-label={label}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="40 60" strokeLinecap="round" />
    </svg>
  );
}
