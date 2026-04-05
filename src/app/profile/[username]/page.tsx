"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CareCueLogo } from "@/components/CareCueLogo";
import { ExpressionProfileCard } from "@/components/ExpressionProfileCard";
import type { PublicReceiverProfile } from "@/lib/types";
import { setPrefillReceiver } from "@/lib/giverSession";
import { getPublicProfile } from "@/lib/storage";

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = String(params.username ?? "");
  const [data, setData] = useState<PublicReceiverProfile | null | undefined>(
    undefined
  );

  useEffect(() => {
    const p = getPublicProfile(username);
    setData(p ?? null);
  }, [username]);

  if (data === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-light">
        <span className="text-neutral-mid">Loading…</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-light px-6 text-center">
        <p className="text-neutral-dark">This profile link isn&apos;t available on this device.</p>
        <p className="mt-2 text-sm text-neutral-mid">
          Ask them to resend their CareCue link, or start your own session.
        </p>
        <Link href="/" className="mt-6 text-purple underline">
          Go home
        </Link>
      </div>
    );
  }

  const name = data.firstName || "them";

  const startGiver = () => {
    setPrefillReceiver(data);
    router.push("/giver/context");
  };

  const showPool =
    !data.raw.skipGroup &&
    data.raw.groupGoal?.trim() &&
    data.raw.groupAmount?.trim();

  return (
    <div className="min-h-dvh bg-neutral-light pb-16">
      <header className="px-4 pt-6 text-center">
        <CareCueLogo size="sm" className="inline-block" />
        <p className="mt-2 text-xs text-teal">Shared by {data.firstName}</p>
      </header>

      <div className="mt-6 bg-gradient-to-b from-teal-light to-neutral-light px-4 py-8 text-center">
        <h1 className="text-xl font-semibold text-teal-dark">
          {name}&apos;s CareCue profile
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-neutral-mid">
          Here&apos;s what would genuinely mean something to them
        </p>
      </div>

      <div className="mx-auto max-w-[1000px] px-4 md:px-8 mt-8 flex flex-col md:flex-row items-start gap-8 md:gap-16">
        {/* ── Left Column: Profile Card ── */}
        <div className="w-full md:w-[480px] shrink-0">
          <ExpressionProfileCard
            profile={data.profile}
            form={data.raw}
            readOnly
          />
        </div>

        {/* ── Right Column: CTAs and Group Gifting ── */}
        <div className="w-full md:flex-1 flex flex-col gap-6">
          <div className="rounded-card border border-purple bg-white p-5 shadow-card">
            <h2 className="text-md font-semibold text-purple">
              Gifting {name}?
            </h2>
            <p className="mt-2 text-sm text-neutral-mid leading-relaxed">
              Let CareCue help you find the right direction based on their
              profile.
            </p>
            <button
              type="button"
              onClick={startGiver}
              className="mt-4 w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
            >
              Find my gift direction →
            </button>
          </div>

          {showPool && (
            <div className="rounded-card border border-teal/30 bg-teal-light/50 p-5">
              <p className="text-sm font-semibold text-teal-dark">Group pool</p>
              <p className="mt-1 text-sm text-[#085041]">{data.raw.groupGoal}</p>
              <p className="mt-2 text-sm font-medium text-teal-dark">
                Target ₹
                {Number(data.raw.groupAmount.replace(/,/g, "") || 0).toLocaleString("en-IN")}
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-teal/20">
                <div className="h-full w-[35%] rounded-full bg-teal" />
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-btn bg-teal py-3 text-sm font-semibold text-white opacity-90"
              >
                Contribute to the pool →
              </button>
              <p className="mt-2 text-xs text-neutral-mid">
                Payment flow coming soon — UI preview only
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
