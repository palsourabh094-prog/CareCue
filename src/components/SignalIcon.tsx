export function SignalIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
    >
      <circle cx="14" cy="24" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="34" cy="28" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M18 22c2-2 6-4 10-2M22 26c3 2 8 4 10 1"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
