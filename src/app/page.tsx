"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CareCueLogo } from "@/components/CareCueLogo";
import { GiftBoxIcon } from "@/components/GiftBoxIcon";
import { SignalIcon } from "@/components/SignalIcon";
import { clearChatBoot } from "@/lib/giverSession";
import { getOnboarded } from "@/lib/storage";

type Mode = "giver" | "receiver" | null;

export default function LandingPage() {
  const [mode, setMode] = useState<Mode>(null);
  const router = useRouter();

  useEffect(() => {
    if (!getOnboarded()) router.replace("/onboarding");
  }, [router]);

  const start = () => {
    if (!mode) return;
    if (mode === "giver") {
      sessionStorage.removeItem("carecue_giver_chat");
      sessionStorage.removeItem("carecue_giver_brief");
      clearChatBoot();
      router.push("/giver/context");
    } else router.push("/receiver/step1");
  };

  if (!getOnboarded()) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-neutral-light text-neutral-mid">
        Loading…
      </div>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-neutral-light px-5 py-10">
      <div className="mb-10 text-center">
        <CareCueLogo size="lg" className="block" />
        <p className="mx-auto mt-3 max-w-[320px] text-md text-neutral-mid">
          The confidence layer between intention and meaning
        </p>
      </div>

      <div className="grid w-full max-w-[390px] gap-4 sm:max-w-[520px] md:max-w-4xl md:grid-cols-2 md:gap-8">
        <button
          type="button"
          onClick={() => setMode("giver")}
          className={`group text-left transition duration-150 ${
            mode === "giver"
              ? "rounded-card border border-purple shadow-card"
              : "rounded-card border-l-[3px] border-l-purple border border-transparent bg-white shadow-card hover:border-purple"
          }`}
        >
          <div className="rounded-card bg-white p-6">
            <span className="inline-block rounded-full bg-purple-light px-3 py-1 text-xs font-medium tracking-[0.04em] text-purple">
              I want to give
            </span>
            <h2 className="mt-3 text-lg font-semibold text-neutral-dark">
              Find the right gift direction
            </h2>
            <p className="mt-2 text-base text-neutral-mid leading-relaxed">
              You know you care. CareCue helps you figure out what that looks
              like as a gift.
            </p>
            <div className="mt-4 flex justify-end text-purple">
              <GiftBoxIcon className="h-12 w-12" />
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode("receiver")}
          className={`group text-left transition duration-150 ${
            mode === "receiver"
              ? "rounded-card border border-teal shadow-card"
              : "rounded-card border-l-[3px] border-l-teal border border-transparent bg-white shadow-card hover:border-teal"
          }`}
        >
          <div className="rounded-card bg-white p-6">
            <span className="inline-block rounded-full bg-teal-light px-3 py-1 text-xs font-medium tracking-[0.04em] text-teal">
              I want to be understood
            </span>
            <h2 className="mt-3 text-lg font-semibold text-neutral-dark">
              Signal what truly matters
            </h2>
            <p className="mt-2 text-base text-neutral-mid leading-relaxed">
              No wishlists. No awkward hints. Just a shareable profile that
              tells people what would actually mean something.
            </p>
            <div className="mt-4 flex justify-end text-teal">
              <SignalIcon className="h-12 w-12" />
            </div>
          </div>
        </button>
      </div>

      <div className="mt-8 w-full max-w-[400px] px-1">
        <button
          type="button"
          disabled={!mode}
          onClick={start}
          className="w-full rounded-btn bg-purple py-[14px] text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Start CareCue →
        </button>
      </div>

      <p className="mt-8 text-center text-xs text-[#9B9B9B]">
        No products. No ads. No transactions. Just clarity.
      </p>

      <Link
        href="/onboarding"
        className="mt-4 text-xs text-neutral-mid underline opacity-70"
      >
        View intro slides
      </Link>
    </main>
  );
}
