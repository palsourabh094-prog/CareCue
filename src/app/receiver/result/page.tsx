"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ExpressionProfileCard } from "@/components/ExpressionProfileCard";
import { AmazonGiftCards } from "@/components/AmazonGiftCards";
import type { ExpressionProfile, ReceiverForm } from "@/lib/types";
import {
  clearReceiverDraft,
  loadReceiverDraft,
  slugUsername,
} from "@/lib/receiverDraft";
import {
  savePublicProfile,
  setLastProfileSlug,
  setLoggedIn,
  setReceiverStore,
  setUsername,
} from "@/lib/storage";

const QRModal = dynamic(() => import("@/components/QRModal"), { ssr: false });

export default function ReceiverResultPage() {
  const [profile, setProfile] = useState<ExpressionProfile | null>(null);
  const [form, setForm] = useState<ReceiverForm | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [retry, setRetry] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const draft = loadReceiverDraft();
    const full: ReceiverForm = {
      values: draft.values ?? [],
      avoid: draft.avoid ?? [],
      goal: draft.goal ?? "",
      specificNeed: draft.specificNeed ?? "",
      firstName: draft.firstName ?? "",
      groupGoal: draft.groupGoal ?? "",
      groupAmount: draft.groupAmount ?? "",
      shareMethods: draft.shareMethods ?? [],
      skipGroup: draft.skipGroup ?? false,
    };
    setForm(full);
    const profileSlug = slugUsername(full.firstName || "friend");
    setSlug(profileSlug);

    (async () => {
      try {
        const res = await fetch("/api/ai/expression-profile", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            values: full.values,
            avoid: full.avoid,
            goal: full.goal,
            specific_need: full.specificNeed,
            custom_values: full.customValues,
            custom_avoid: full.customAvoid,
          }),
        });
        const data = (await res.json()) as {
          profile?: ExpressionProfile;
          error?: string;
        };
        if (!res.ok || !data.profile) throw new Error(data.error);
        setProfile(data.profile);
        savePublicProfile({
          username: profileSlug,
          firstName: full.firstName || "Friend",
          profile: data.profile,
          raw: full,
        });
        setReceiverStore({ form: full, profile: data.profile });
        setLastProfileSlug(profileSlug);
        if (full.firstName) setUsername(full.firstName);
        setLoggedIn(true);
        clearReceiverDraft();
      } catch {
        setErr("CareCue is thinking — tap to retry");
        ran.current = false;
      }
    })();
  }, [retry]);

  const copyLink = async () => {
    if (!slug || typeof window === "undefined") return;
    const url = `${window.location.origin}/profile/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
  };

  const onWhatsApp = () => {
    if (!slug || !profile || typeof window === "undefined") return;
    const url = `${window.location.origin}/profile/${slug}`;
    const text = encodeURIComponent(
      `My CareCue expression profile: ${url}\n\n${profile.headline}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const downloadPng = async () => {
    if (!cardRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(cardRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
    });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "carecue-profile.png";
    a.click();
  };

  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (slug && typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/profile/${slug}`);
    }
  }, [slug]);

  if (err) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-light px-6">
        <button
          type="button"
          onClick={() => {
            setErr(null);
            setRetry((x) => x + 1);
          }}
          className="text-purple underline"
        >
          {err}
        </button>
        <Link href="/receiver/step1" className="mt-4 text-sm text-neutral-mid">
          Back to edit
        </Link>
      </div>
    );
  }

  if (!profile || !form || !slug) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-light text-neutral-mid">
        <div className="flex flex-col items-center gap-3">
          <TypingDotsTeal />
          <span className="text-sm">Crafting your profile…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-neutral-light px-4 md:px-8 py-8 md:py-16 pb-24">
      <div className="mx-auto w-full max-w-[1000px]">
        <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start">
          
          {/* ── Left Column: Profile Card + Actions ── */}
          <div className="w-full md:w-[480px] shrink-0 flex flex-col">
            <div ref={cardRef}>
              <ExpressionProfileCard profile={profile} form={form} />
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => void copyLink()}
                className="w-full rounded-btn border border-teal py-3 text-sm font-semibold text-teal transition duration-150 hover:bg-teal-light active:scale-[0.98]"
              >
                Copy profile link
              </button>
              <button
                type="button"
                onClick={onWhatsApp}
                className="w-full rounded-btn bg-teal py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
              >
                Share on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => void downloadPng()}
                className="w-full rounded-btn border border-black/[0.12] bg-white py-3 text-sm font-semibold text-neutral-dark transition duration-150 hover:bg-neutral-light active:scale-[0.98]"
              >
                Download as image
              </button>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="w-full rounded-btn border border-black/[0.12] bg-white py-3 text-sm font-semibold text-neutral-dark transition duration-150 hover:bg-neutral-light active:scale-[0.98]"
              >
                Generate QR code
              </button>
              <Link
                href={`/profile/${slug}`}
                className="text-center text-sm text-teal underline mt-2"
              >
                Preview public link
              </Link>
              <Link
                href="/"
                className="text-center text-sm text-neutral-mid underline"
              >
                Back to home
              </Link>
            </div>
          </div>

          {/* ── Right Column: Gift suggestions ── */}
          <div className="w-full md:flex-1 flex flex-col">
            <AmazonGiftCards
              contextText={`Values: ${(form.values ?? []).join(", ")}${form.customValues ? ` (${form.customValues})` : ""}
Avoid: ${(form.avoid ?? []).join(", ")}${form.customAvoid ? ` (${form.customAvoid})` : ""}
Current chapter / goal: ${form.goal}
Specific need: ${form.specificNeed ?? ""}
Profile headline: ${profile.headline}
Gift direction from profile: ${profile.direction}
Please avoid: ${profile.avoid}`}
              theme="teal"
            />
          </div>
        </div>
      </div>

      {qrOpen && (
        <QRModal url={shareUrl} onClose={() => setQrOpen(false)} />
      )}
    </div>
  );
}

function TypingDotsTeal() {
  return (
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-teal/40 animate-bounce-dot"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
