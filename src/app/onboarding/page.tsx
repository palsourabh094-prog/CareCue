"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { setOnboarded } from "@/lib/storage";

const slides = [
  {
    title: "Gifting is communication",
    body: "Every gift says something about your relationship. CareCue helps you say the right thing.",
    art: "purple",
  },
  {
    title: "Two sides of every gift",
    body: "Whether you're giving or receiving, CareCue gives both of you clarity — without spoiling the surprise.",
    art: "mix",
  },
  {
    title: "No products. No catalog.",
    body: "CareCue works before the transaction. You leave with direction, confidence, and a brief you can trust.",
    art: "teal",
  },
];

function SlideArt({ variant }: { variant: string }) {
  if (variant === "purple") {
    return (
      <div className="relative mx-auto h-48 w-48">
        <div className="absolute left-4 top-8 h-16 w-16 rotate-12 rounded-2xl bg-purple-light" />
        <div className="absolute right-6 top-12 h-20 w-20 -rotate-6 rounded-full bg-purple/20" />
        <div className="absolute bottom-6 left-10 h-14 w-14 rounded-lg bg-purple/40" />
      </div>
    );
  }
  if (variant === "mix") {
    return (
      <div className="relative mx-auto flex h-48 w-full max-w-xs items-center justify-center">
        <div className="h-1 w-24 rounded-full bg-gradient-to-r from-purple to-teal" />
        <div className="absolute left-8 top-16 h-12 w-12 rounded-full border-2 border-purple" />
        <div className="absolute right-8 bottom-16 h-12 w-12 rounded-full border-2 border-teal" />
        <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-dark" />
      </div>
    );
  }
  return (
    <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
      <div className="h-36 w-28 rounded-modal bg-white shadow-elevated ring-1 ring-purple/20" />
      <div className="absolute inset-0 rounded-full bg-teal/10 blur-2xl" />
    </div>
  );
}

export default function OnboardingPage() {
  const [i, setI] = useState(0);
  const router = useRouter();
  const goHome = () => {
    setOnboarded();
    router.push("/");
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-neutral-light">
      <button
        type="button"
        onClick={goHome}
        className="absolute right-4 top-4 z-10 text-sm text-neutral-mid underline"
      >
        Skip
      </button>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="relative flex-1 overflow-hidden">
          <div
            className="flex h-full transition-transform duration-300 ease-in-out"
            style={{ transform: `translateX(-${i * 100}%)` }}
          >
          {slides.map((s, idx) => (
            <div
              key={s.title}
              className="w-full min-w-full shrink-0 px-6 pt-16"
              aria-hidden={idx !== i}
            >
              <SlideArt variant={s.art} />
              <h1 className="mt-8 text-center text-2xl font-semibold text-neutral-dark">
                {s.title}
              </h1>
              <p className="mx-auto mt-4 max-w-sm text-center text-base text-neutral-mid leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-2 pb-4">
        {slides.map((_, idx) => (
          <span
            key={idx}
            className={`rounded-full transition-all duration-200 ${
              idx === i ? "h-2 w-2 bg-purple" : "h-1.5 w-1.5 bg-black/[0.12]"
            }`}
          />
        ))}
      </div>

      <div className="px-6 pb-10">
        {i < slides.length - 1 ? (
          <button
            type="button"
            onClick={() => setI((x) => x + 1)}
            className="w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
          >
            Next →
          </button>
        ) : (
          <button
            type="button"
            onClick={goHome}
            className="w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white transition duration-150 hover:brightness-95 active:scale-[0.98]"
          >
            Get started →
          </button>
        )}
      </div>
    </div>
  );
}
