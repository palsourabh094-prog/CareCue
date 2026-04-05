"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FlowHeader } from "@/components/FlowHeader";
import { SelectChip } from "@/components/SelectChip";
import { CustomTextInput } from "@/components/CustomTextInput";
import { loadReceiverDraft, saveReceiverDraft } from "@/lib/receiverDraft";

const VALUES = [
  "Useful in my daily life",
  "Emotionally meaningful",
  "Experiential (outings, activities)",
  "Handmade / personal effort",
  "Contributes to a goal I have",
  "Surprising — I trust your judgment",
  "Something I'd never buy myself",
  "Timeless, not trendy",
];

const AVOID = [
  "Generic gift vouchers",
  "Duplicate items",
  "Things that need maintenance",
  "Heavily branded items",
  "Overly practical household stuff",
  "Anything too expensive — I feel guilty",
  "Sugary / unhealthy food items",
  "Fragrance / perfume",
];

export default function ReceiverStep1Page() {
  const router = useRouter();
  const initial = useMemo(() => loadReceiverDraft(), []);
  const [firstName, setFirstName] = useState(initial.firstName ?? "");
  const [values, setValues] = useState<string[]>(initial.values ?? []);
  const [avoid, setAvoid] = useState<string[]>(initial.avoid ?? []);
  const [goal, setGoal] = useState(initial.goal ?? "");
  const [specificNeed, setSpecificNeed] = useState(initial.specificNeed ?? "");
  const [customValues, setCustomValues] = useState(initial.customValues ?? "");
  const [customAvoid, setCustomAvoid] = useState(initial.customAvoid ?? "");

  const toggle = (arr: string[], set: (v: string[]) => void, s: string) => {
    set(arr.includes(s) ? arr.filter((x) => x !== s) : [...arr, s]);
  };

  const persist = () => {
    saveReceiverDraft({
      firstName,
      values,
      avoid,
      goal,
      specificNeed,
      customValues: customValues.trim() || undefined,
      customAvoid: customAvoid.trim() || undefined,
    });
  };

  const toGroup = () => {
    persist();
    saveReceiverDraft({ skipGroup: false });
    router.push("/receiver/group");
  };

  const skipToProfile = () => {
    persist();
    saveReceiverDraft({ skipGroup: true, groupGoal: "", groupAmount: "", shareMethods: [] });
    router.push("/receiver/result");
  };

  return (
    <div className="min-h-dvh bg-neutral-light pb-8">
      <FlowHeader flow="receiver" step={1} total={2} backHref="/" />
      <div className="mx-auto max-w-[480px] md:max-w-2xl animate-fade-up px-4 md:px-8 py-6 md:py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-teal">
          Receiver · Step 1 of 2
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-neutral-dark">
          Create your expression profile
        </h1>
        <p className="mt-2 text-base text-neutral-mid">
          Tell people what matters to you — without a list of products. Share
          it before any birthday, festival, or occasion.
        </p>

        <div className="mt-8 space-y-8 rounded-card border border-black/[0.08] bg-white p-6 shadow-card">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              First name (for sharing)
            </label>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Priya"
              className="w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-teal focus:ring-[0_0_0_3px_rgba(29,158,117,0.15)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              I appreciate gifts that are…
            </label>
            <div className="flex flex-wrap gap-2">
              {VALUES.map((v) => (
                <SelectChip
                  key={v}
                  variant="teal"
                  selected={values.includes(v)}
                  onClick={() => toggle(values, setValues, v)}
                >
                  {v}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customValues}
              onChange={setCustomValues}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              I&apos;d prefer gifters avoid…
            </label>
            <div className="flex flex-wrap gap-2">
              {AVOID.map((v) => (
                <SelectChip
                  key={v}
                  variant="teal"
                  selected={avoid.includes(v)}
                  onClick={() => toggle(avoid, setAvoid, v)}
                >
                  {v}
                </SelectChip>
              ))}
            </div>
            <CustomTextInput
              value={customAvoid}
              onChange={setCustomAvoid}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              My current chapter
            </label>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What are you focused on, building toward, or would love support with? e.g. Setting up my first apartment, learning watercolour, training for a half-marathon, planning a solo trip to Japan…"
              rows={5}
              className="min-h-[100px] w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-teal focus:ring-[0_0_0_3px_rgba(29,158,117,0.15)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              One thing I actually need right now (optional)
            </label>
            <input
              value={specificNeed}
              onChange={(e) => setSpecificNeed(e.target.value)}
              placeholder="e.g. A good reading lamp, a yoga mat, noise-cancelling headphones — something specific it's OK for people to know about"
              className="w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-teal focus:ring-[0_0_0_3px_rgba(29,158,117,0.15)]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={toGroup}
          className="mt-8 w-full rounded-btn bg-teal py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
        >
          Continue to group gifting →
        </button>
        <button
          type="button"
          onClick={skipToProfile}
          className="mt-3 w-full rounded-btn border border-teal py-3 text-sm font-semibold text-teal transition duration-150 hover:bg-teal-light active:scale-[0.98]"
        >
          Skip — just create my profile
        </button>
      </div>
    </div>
  );
}
