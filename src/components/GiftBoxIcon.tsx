export function GiftBoxIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
    >
      <path
        d="M8 20h32v18a4 4 0 01-4 4H12a4 4 0 01-4-4V20z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M24 8v34" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M14 14c0-4 3.5-6 10-6s10 2 10 6H14z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8 20h32" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
