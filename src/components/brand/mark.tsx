export function Monogram({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 31V9l10 13L25 9v22M25 20h10M35 9v22"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="35" cy="6" r="1.85" fill="var(--warm, #c5a572)" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="brand-wordmark" aria-hidden="true">
      <Monogram /> <span>MNH</span>
    </span>
  );
}
