"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FlowHeader } from "@/components/FlowHeader";
import { SelectChip } from "@/components/SelectChip";
import { loadReceiverDraft, saveReceiverDraft } from "@/lib/receiverDraft";

const SHARE = [
  "WhatsApp invitation",
  "QR code at event",
  "Link in bio / Instagram",
  "Email to guests",
];

export default function ReceiverGroupPage() {
  const router = useRouter();
  const initial = useMemo(() => loadReceiverDraft(), []);
  const [groupGoal, setGroupGoal] = useState(initial.groupGoal ?? "");
  const [groupAmount, setGroupAmount] = useState(initial.groupAmount ?? "");
  const [shareMethods, setShareMethods] = useState<string[]>(
    initial.shareMethods ?? []
  );

  const toggleShare = (s: string) => {
    setShareMethods((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const persist = () => {
    saveReceiverDraft({
      groupGoal,
      groupAmount,
      shareMethods,
      skipGroup: false,
    });
  };

  const generate = () => {
    persist();
    router.push("/receiver/result");
  };

  const skip = () => {
    saveReceiverDraft({
      skipGroup: true,
      groupGoal: "",
      groupAmount: "",
      shareMethods: [],
    });
    router.push("/receiver/result");
  };

  const amtNum = Number(groupAmount.replace(/,/g, "") || 0);
  const showPreview = groupAmount.trim().length > 0 && amtNum > 0;

  return (
    <div className="min-h-dvh bg-neutral-light pb-8">
      <FlowHeader flow="receiver" step={2} total={2} backHref="/receiver/step1" />
      <div className="mx-auto max-w-[480px] md:max-w-2xl animate-fade-up px-4 md:px-8 py-6 md:py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-teal">
          Receiver · Step 2 of 2
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-neutral-dark">
          Enable group gifting
        </h1>
        <p className="mt-2 text-base text-neutral-mid">
          Instead of 10 small things, let people pool toward something that
          actually matters to you.
        </p>

        <div className="mt-8 space-y-8 rounded-card border border-black/[0.08] bg-white p-6 shadow-card">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              What would you love people to contribute toward?
            </label>
            <input
              value={groupGoal}
              onChange={(e) => setGroupGoal(e.target.value)}
              placeholder="e.g. A Kindle Paperwhite, a weekend trip, new camera lens, a pottery class series"
              className="w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-teal focus:ring-[0_0_0_3px_rgba(29,158,117,0.15)]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              Approximate amount (₹)
            </label>
            <input
              inputMode="numeric"
              value={groupAmount}
              onChange={(e) => setGroupAmount(e.target.value.replace(/[^\d,]/g, ""))}
              placeholder="e.g. 4000"
              className="w-full rounded-input border border-black/[0.12] px-4 py-3 text-base outline-none transition duration-150 focus:border-teal focus:ring-[0_0_0_3px_rgba(29,158,117,0.15)]"
            />
            <p className="mt-2 text-xs text-neutral-mid">
              Don&apos;t worry about being exact — this just helps people
              understand the scale
            </p>
          </div>

          {showPreview && (
            <div className="border-l-4 border-l-teal bg-teal-light/40 p-4">
              <p className="text-sm font-semibold text-teal-dark">
                Here&apos;s what your pool page will look like
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-teal/20">
                <div className="h-full w-[35%] rounded-full bg-teal" />
              </div>
              <p className="mt-3 text-xs text-[#085041]">
                Arjun ₹500 · Sneha ₹1,000 · Priya ₹500 · +4 others invited
              </p>
              <p className="mt-2 text-sm font-medium text-teal-dark">
                ₹2,000 of ₹{amtNum.toLocaleString("en-IN")} goal
              </p>
              <p className="mt-2 text-xs text-neutral-mid">
                Givers see progress but not each other&apos;s amounts
              </p>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-dark">
              How will you share this?
            </label>
            <div className="flex flex-wrap gap-2">
              {SHARE.map((s) => (
                <SelectChip
                  key={s}
                  variant="teal"
                  selected={shareMethods.includes(s)}
                  onClick={() => toggleShare(s)}
                >
                  {s}
                </SelectChip>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={generate}
          className="mt-8 w-full rounded-btn bg-teal py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
        >
          Generate my CareCue profile →
        </button>
        <button
          type="button"
          onClick={skip}
          className="mt-3 w-full rounded-btn border border-teal py-3 text-sm font-semibold text-teal transition duration-150 hover:bg-teal-light active:scale-[0.98]"
        >
          Skip group gifting — just create profile
        </button>
      </div>
    </div>
  );
}
