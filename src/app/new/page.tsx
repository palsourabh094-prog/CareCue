"use client";

import Link from "next/link";
import { CareCueLogo } from "@/components/CareCueLogo";

export default function NewSessionPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-light px-6 py-12">
      <CareCueLogo size="sm" />
      <h1 className="mt-8 text-2xl font-semibold text-neutral-dark">New session</h1>
      <p className="mt-2 text-sm text-neutral-mid">
        Choose how you want to use CareCue right now.
      </p>
      <Link
        href="/giver/context"
        className="mt-10 w-full rounded-btn bg-purple py-4 text-center text-sm font-semibold text-white shadow-card"
      >
        I want to give — gift direction
      </Link>
      <Link
        href="/receiver/step1"
        className="mt-4 w-full rounded-btn bg-teal py-4 text-center text-sm font-semibold text-white shadow-card"
      >
        I want to be understood — expression profile
      </Link>
      <Link href="/" className="mt-8 text-center text-sm text-neutral-mid underline">
        Back to home
      </Link>
    </div>
  );
}
