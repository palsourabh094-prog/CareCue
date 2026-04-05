"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FlowHeader } from "@/components/FlowHeader";
import { SelectChip } from "@/components/SelectChip";
import { CustomTextInput } from "@/components/CustomTextInput";
import type { GiverRelationship } from "@/lib/types";
import {
  clearPrefillReceiver,
  getPrefillReceiver,
  loadGiverContext,
  saveGiverContext,
} from "@/lib/giverSession";
import type { PublicReceiverProfile } from "@/lib/types";

const RELATIONSHIPS: GiverRelationship[] = [
  "Partner / spouse",
  "Close friend",
  "Parent",
  "Son / daughter",
  "Sibling",
  "Colleague",
  "Extended family",
  "Other",
];

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Festival / Diwali",
  "Graduation",
  "Farewell",
  "Just because",
  "New job",
  "Recovery / get well",
];

const BUDGETS = [
  "Under ₹500",
  "₹500–₹2,000",
  "₹2,000–₹5,000",
  "₹5,000–₹15,000",
  "₹15,000+",
];

const INTENTS = [
  "I appreciate you",
  "I see who you are",
  "I'm proud of you",
  "I'm sorry I've been distant",
  "I'm thinking of you",
  "I want to support your goals",
  "Thank you",
  "Let's celebrate",
];

export default function GiverContextPage() {
  const router = useRouter();
  const initial = useMemo(() => loadGiverContext(), []);
  const [relationship, setRelationship] = useState<GiverRelationship | undefined>(
    initial.relationship
  );
  const [occasion, setOccasion] = useState<string | undefined>(initial.occasion);
  const [budget, setBudget] = useState<string | undefined>(initial.budget);
  const [emotionalIntent, setEmotionalIntent] = useState<string[]>(
    initial.emotionalIntent ?? []
  );
  const [pulse, setPulse] = useState<"rel" | "occ" | "bud" | null>(null);
  const [prefillNote, setPrefillNote] = useState<string | null>(null);

  // Custom text fields
  const [customRelationship, setCustomRelationship] = useState(initial.customRelationship ?? "");
  const [customOccasion, setCustomOccasion] = useState(initial.customOccasion ?? "");
  const [customBudget, setCustomBudget] = useState(initial.customBudget ?? "");
  const [customEmotionalIntent, setCustomEmotionalIntent] = useState(initial.customEmotionalIntent ?? "");

  useEffect(() => {
    const raw = getPrefillReceiver() as PublicReceiverProfile | null;
    if (!raw?.profile) return;
    const snapshot = [
      raw.profile.headline,
      raw.profile.values,
      raw.profile.direction,
      raw.profile.avoid,
      raw.profile.goal,
    ].join(" | ");
    saveGiverContext({
      ...loadGiverContext(),
      receiverSnapshot: snapshot,
    });
    clearPrefillReceiver();
    setPrefillNote(
      `Loaded signals from ${raw.firstName}'s expression profile — we'll fold this into your conversation.`
    );
  }, []);

  const toggleIntent = (s: string) => {
    setEmotionalIntent((prev) => {
      if (prev.includes(s)) return prev.filter((x) => x !== s);
      if (prev.length >= 2) return [prev[0], s];
      return [...prev, s];
    });
  };

  const canContinue = Boolean(relationship && occasion && budget);

  const onContinue = () => {
    if (!relationship) {
      setPulse("rel");
      return;
    }
    if (!occasion) {
      setPulse("occ");
      return;
    }
    if (!budget) {
      setPulse("bud");
      return;
    }
    saveGiverContext({
      ...loadGiverContext(),
      relationship,
      occasion,
      budget,
      emotionalIntent,
      customRelationship: customRelationship.trim() || undefined,
      customOccasion: customOccasion.trim() || undefined,
      customBudget: customBudget.trim() || undefined,
      customEmotionalIntent: customEmotionalIntent.trim() || undefined,
    });
    router.push("/giver/recipient");
  };

  const pulseCls = (key: "rel" | "occ" | "bud") =>
    pulse === key ? "rounded-xl p-0.5 animate-pulse-border" : "";

  return (
    <div className="min-h-dvh bg-neutral-light pb-8">
      <FlowHeader flow="giver" step={1} total={3} backHref="/" />
      <div className="mx-auto max-w-[480px] md:max-w-2xl animate-fade-up px-4 md:px-8 py-6 md:py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-purple">
          Giver · Step 1 of 3
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-neutral-dark">
          Set the scene
        </h1>
        <p className="mt-2 text-base text-neutral-mid">
          The more context you give, the more confident your gift decision will
          be.
        </p>

        {prefillNote && (
          <div className="mt-4 rounded-btn border border-purple/20 bg-purple-light px-4 py-3 text-sm text-purple-dark">
            {prefillNote}
          </div>
        )}

        <div className="mt-8 space-y-8 rounded-card border border-black/[0.08] bg-white p-6 shadow-card">
          <div className={pulseCls("rel")}>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              Relationship
            </label>
            <div className="flex flex-wrap gap-2">
              {RELATIONSHIPS.map((r) => (
                <SelectChip
                  key={r}
                  selected={relationship === r}
                  onClick={() => {
                    setRelationship(r);
                    setPulse(null);
                  }}
                >
                  {r}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customRelationship}
              onChange={setCustomRelationship}
            />
            {pulse === "rel" && (
              <p className="mt-2 text-xs text-neutral-mid">
                Just this field and you&apos;re ready to continue
              </p>
            )}
          </div>

          <div className={pulseCls("occ")}>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              What is the occasion?
            </label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <SelectChip
                  key={o}
                  selected={occasion === o}
                  onClick={() => {
                    setOccasion(o);
                    setPulse(null);
                  }}
                >
                  {o}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customOccasion}
              onChange={setCustomOccasion}
            />
            {pulse === "occ" && (
              <p className="mt-2 text-xs text-neutral-mid">
                Just this field and you&apos;re ready to continue
              </p>
            )}
          </div>

          <div className={pulseCls("bud")}>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              Budget range
            </label>
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <SelectChip
                  key={b}
                  selected={budget === b}
                  onClick={() => {
                    setBudget(b);
                    setPulse(null);
                  }}
                >
                  {b}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customBudget}
              onChange={setCustomBudget}
            />
            {pulse === "bud" && (
              <p className="mt-2 text-xs text-neutral-mid">
                Just this field and you&apos;re ready to continue
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              Emotional intent
            </label>
            <p className="mb-2 text-xs text-neutral-mid">
              Choose up to two
            </p>
            <div className="flex flex-wrap gap-2">
              {INTENTS.map((t) => (
                <SelectChip
                  key={t}
                  selected={emotionalIntent.includes(t)}
                  onClick={() => toggleIntent(t)}
                >
                  {t}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customEmotionalIntent}
              onChange={setCustomEmotionalIntent}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98] disabled:opacity-40"
          disabled={false}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
