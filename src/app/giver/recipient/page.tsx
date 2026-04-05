"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FlowHeader } from "@/components/FlowHeader";
import { SelectChip } from "@/components/SelectChip";
import { CustomTextInput } from "@/components/CustomTextInput";
import { loadGiverContext, saveGiverContext } from "@/lib/giverSession";

const PERSONALITY = [
  "Creative",
  "Practical / logical",
  "Adventurous",
  "Homebody",
  "Sentimental",
  "Minimalist",
  "Foodie",
  "Outdoorsy",
  "Tech-savvy",
  "Wellness-focused",
  "Social / outgoing",
  "Introvert / quiet",
  "Ambitious",
  "Spontaneous",
];

const VIBES = [
  "Warm and close",
  "Solid but busy",
  "Reconnecting after distance",
  "Long-distance",
  "Complicated but caring",
  "Professional but friendly",
];

function headingFor(rel?: string): string {
  if (!rel) return "Tell me about them";
  if (rel === "Partner / spouse") return "Tell me about them";
  if (rel === "Parent") return "Tell me about your parent";
  if (rel === "Close friend") return "Tell me about your friend";
  if (rel === "Son / daughter") return "Tell me about your child";
  return "Tell me about them";
}

export default function GiverRecipientPage() {
  const router = useRouter();
  const ctx0 = useMemo(() => loadGiverContext(), []);
  const [age, setAge] = useState(ctx0.age ?? "");
  const [personality, setPersonality] = useState<string[]>(ctx0.personality ?? []);
  const [interests, setInterests] = useState(ctx0.interests ?? "");
  const [vibe, setVibe] = useState<string | undefined>(ctx0.vibe);
  const [lastGift, setLastGift] = useState(ctx0.lastGift ?? "");
  const [pulseAge, setPulseAge] = useState(false);
  const [pulseInt, setPulseInt] = useState(false);

  // Custom text fields
  const [customPersonality, setCustomPersonality] = useState(ctx0.customPersonality ?? "");
  const [customVibe, setCustomVibe] = useState(ctx0.customVibe ?? "");

  const togglePersonality = (s: string) => {
    setPersonality((prev) => {
      if (prev.includes(s)) return prev.filter((x) => x !== s);
      if (prev.length >= 4) return [...prev.slice(0, 3), s];
      return [...prev, s];
    });
  };

  const canContinue = age.trim().length > 0 && interests.trim().length > 0;

  const onContinue = () => {
    if (!age.trim()) {
      setPulseAge(true);
      setTimeout(() => setPulseAge(false), 2000);
      return;
    }
    if (!interests.trim()) {
      setPulseInt(true);
      setTimeout(() => setPulseInt(false), 2000);
      return;
    }
    saveGiverContext({
      ...loadGiverContext(),
      age: age.trim(),
      personality,
      interests: interests.trim(),
      vibe,
      lastGift: lastGift.trim() || undefined,
      customPersonality: customPersonality.trim() || undefined,
      customVibe: customVibe.trim() || undefined,
    });
    router.push("/giver/chat");
  };

  return (
    <div className="min-h-dvh bg-neutral-light pb-8">
      <FlowHeader flow="giver" step={2} total={3} backHref="/giver/context" />
      <div className="mx-auto max-w-[480px] md:max-w-2xl animate-fade-up px-4 md:px-8 py-6 md:py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-purple">
          Giver · Step 2 of 3
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-neutral-dark">
          {headingFor(ctx0.relationship)}
        </h1>
        <p className="mt-2 text-base text-neutral-mid">
          A few details help CareCue ask better questions next.
        </p>

        <div className="mt-8 space-y-8 rounded-card border border-black/[0.08] bg-white p-6 shadow-card">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              Their age (roughly)
            </label>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 28, or mid-40s"
              className={`w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-purple focus:ring-[0_0_0_3px_rgba(83,74,183,0.15)] ${
                pulseAge ? "animate-pulse-border" : ""
              }`}
            />
            {pulseAge && (
              <p className="mt-2 text-xs text-neutral-mid">
                Just this field and you&apos;re ready to continue
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              How would you describe them?
            </label>
            <p className="mb-2 text-xs text-neutral-mid">Up to four</p>
            <div className="flex flex-wrap gap-2">
              {PERSONALITY.map((p) => (
                <SelectChip
                  key={p}
                  selected={personality.includes(p)}
                  onClick={() => togglePersonality(p)}
                >
                  {p}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customPersonality}
              onChange={setCustomPersonality}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              What are they currently into?
            </label>
            <textarea
              value={interests}
              onChange={(e) => setInterests(e.target.value.slice(0, 200))}
              placeholder="Recent hobbies, obsessions, life phases, things they've mentioned wanting or working on…"
              rows={4}
              className={`min-h-[96px] w-full resize-y rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-purple focus:ring-[0_0_0_3px_rgba(83,74,183,0.15)] ${
                pulseInt ? "animate-pulse-border" : ""
              }`}
            />
            <div className="mt-1 text-right text-xs text-neutral-mid opacity-80">
              {interests.length}/200
            </div>
            {pulseInt && (
              <p className="mt-1 text-xs text-neutral-mid">
                Just this field and you&apos;re ready to continue
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              How would you describe your relationship right now?
            </label>
            <div className="flex flex-wrap gap-2">
              {VIBES.map((v) => (
                <SelectChip
                  key={v}
                  selected={vibe === v}
                  onClick={() => setVibe(v)}
                >
                  {v}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customVibe}
              onChange={setCustomVibe}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              What did you give them last time? (optional)
            </label>
            <input
              value={lastGift}
              onChange={(e) => setLastGift(e.target.value)}
              placeholder="e.g. A book, a dinner out, nothing — I always struggle"
              className="w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-purple focus:ring-[0_0_0_3px_rgba(83,74,183,0.15)]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canContinue}
        >
          Start the clarity conversation →
        </button>
      </div>
    </div>
  );
}
