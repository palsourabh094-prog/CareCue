"use client";

import { formatBriefForCopy } from "@/lib/briefLinks";
import type { GiftBrief, GiverContext } from "@/lib/types";
import { AmazonGiftCards } from "@/components/AmazonGiftCards";

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-teal shrink-0" aria-hidden>
      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GiverBriefView({
  brief,
  context,
  stagger,
  onCopy,
  onWhatsApp,
  onNewSession,
}: {
  brief: GiftBrief;
  context: GiverContext;
  stagger?: boolean;
  onCopy: () => void;
  onWhatsApp: () => void;
  onNewSession: () => void;
}) {
  const occ = context.occasion ?? "Occasion";
  const rel = context.relationship ?? "Relationship";
  const delay = (n: number) => (stagger ? { animationDelay: `${n * 60}ms` } : {});
  const fullText = formatBriefForCopy(brief);

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 md:px-8 pb-10 md:py-12">
      <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
        {/* ── Left Column: Brief card ─────────────────────────────────────── */}
        <div className="w-full md:w-[480px] shrink-0">
          <article
        className={`rounded-modal border border-purple/15 bg-white p-7 shadow-elevated ${stagger ? "animate-brief-in opacity-0 [animation-fill-mode:forwards]" : ""}`}
        style={delay(0)}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-purple px-2.5 py-1 text-[11px] font-medium text-white">
            Gift direction
          </span>
          <span className="text-[11px] text-purple-mid">
            {occ} · {rel}
          </span>
        </div>

        <p
          className={`mt-6 text-lg font-semibold leading-snug text-purple-dark ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
          style={delay(1)}
        >
          {brief.direction}
        </p>

        <hr className="my-4 border-purple/15" style={delay(2)} />

        <div
          className={stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}
          style={delay(3)}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.05em] text-purple-mid">
            Why this works
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#3C3489]">{brief.why}</p>
        </div>

        <div
          className={`mt-5 ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
          style={delay(4)}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.05em] text-purple-mid">
            Signals that led here
          </p>
          <ul className="mt-2 flex flex-col gap-2">
            {brief.signals.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-purple">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div
          className={`mt-6 rounded-btn bg-purple p-4 ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
          style={delay(5)}
        >
          <p className="text-[10px] font-medium uppercase tracking-wide text-white/60">
            The feeling this gift should create
          </p>
          <p className="mt-2 text-sm italic leading-relaxed text-white">
            &ldquo;{brief.emotionalGoal}&rdquo;
          </p>
        </div>
          </article>
        </div>

        {/* ── Right Column: Gift suggestions & actions ────────────────────── */}
        <div className="w-full md:flex-1 flex flex-col">
          <AmazonGiftCards
        contextText={`Relationship: ${rel}
Occasion: ${occ}
Budget: ${context.budget ?? "not specified"}
Age: ${context.age ?? ""}
Personality: ${(context.personality ?? []).join(", ")}${context.customPersonality ? ` (${context.customPersonality})` : ""}
Interests: ${context.interests ?? ""}
Gift direction: ${brief.direction}
Emotional goal: ${brief.emotionalGoal}
Signals: ${brief.signals.join(", ")}`}
        theme="purple"
      />

      {/* ── Footer badges ────────────────────────────────────── */}
      <div
        className={`mt-6 flex justify-between gap-2 text-xs text-teal ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
        style={delay(6)}
      >
        <span className="flex items-center gap-1"><Check /> Relationship-aligned</span>
        <span className="flex items-center gap-1"><Check /> Occasion-appropriate</span>
        <span className="flex items-center gap-1"><Check /> Emotionally clear</span>
      </div>

      {/* ── Actions ──────────────────────────────────────────── */}
      <div
        className={`mt-6 flex gap-3 ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
        style={delay(7)}
      >
        <button
          type="button"
          onClick={onCopy}
          className="flex-1 rounded-btn border border-black/[0.12] bg-white py-3 text-sm font-semibold text-neutral-dark transition duration-150 hover:bg-neutral-light active:scale-[0.98]"
        >
          Copy brief
        </button>
        <button
          type="button"
          onClick={onWhatsApp}
          className="flex-1 rounded-btn border border-black/[0.12] bg-white py-3 text-sm font-semibold text-neutral-dark transition duration-150 hover:bg-neutral-light active:scale-[0.98]"
        >
          Share on WhatsApp
        </button>
      </div>

          <button
            type="button"
            onClick={onNewSession}
            className={`mt-4 w-full rounded-btn border border-purple py-3 text-sm font-semibold text-purple transition duration-150 hover:bg-purple-light active:scale-[0.98] ${stagger ? "animate-fade-up opacity-0 [animation-fill-mode:forwards]" : ""}`}
            style={delay(8)}
          >
            Start a new CareCue session
          </button>
        </div>
      </div>

      <p className="sr-only">{fullText}</p>
    </div>

  );
}
