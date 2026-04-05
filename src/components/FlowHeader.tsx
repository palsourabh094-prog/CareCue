"use client";

import Link from "next/link";
import { CareCueLogo } from "./CareCueLogo";

type Flow = "giver" | "receiver";

export function FlowHeader({
  flow,
  step,
  total,
  backHref,
}: {
  flow: Flow;
  step: number;
  total: number;
  backHref: string;
}) {
  const color = flow === "giver" ? "bg-purple" : "bg-teal";
  const inactive = "bg-black/[0.12] w-1.5 h-1.5 rounded-full";
  const active = `w-2 h-2 rounded-full ${color}`;
  const done = flow === "giver" ? "bg-purple/50 w-2 h-2 rounded-full" : "bg-teal/50 w-2 h-2 rounded-full";

  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-black/[0.06] bg-white px-3 py-3">
      <Link
        href={backHref}
        className="flex h-9 w-9 items-center justify-center rounded-btn text-neutral-dark transition duration-150 hover:bg-neutral-light"
        aria-label="Back"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
      <Link href="/" className="min-w-0 flex-1">
        <CareCueLogo size="sm" />
      </Link>
      <div className="flex items-center gap-1.5 pr-1" role="status" aria-label={`Step ${step} of ${total}`}>
        {Array.from({ length: total }, (_, i) => {
          const n = i + 1;
          if (n < step) return <span key={n} className={done} />;
          if (n === step) return <span key={n} className={active} />;
          return <span key={n} className={inactive} />;
        })}
      </div>
    </header>
  );
}
