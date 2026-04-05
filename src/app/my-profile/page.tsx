"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ExpressionProfileCard } from "@/components/ExpressionProfileCard";
import { getLastProfileSlug, getReceiverStore } from "@/lib/storage";

export default function MyProfilePage() {
  const receiver = useMemo(() => getReceiverStore(), []);
  const slug = useMemo(() => getLastProfileSlug(), []);
  const has = Boolean(receiver.profile && receiver.form);

  if (!has || !receiver.profile || !receiver.form) {
    return (
      <div className="flex min-h-dvh flex-col bg-neutral-light px-6 py-12">
        <h1 className="text-[22px] font-semibold text-neutral-dark">My profile</h1>
        <p className="mt-2 text-sm text-neutral-mid leading-relaxed">
          You haven&apos;t created an expression profile on this device yet.
        </p>
        <Link
          href="/receiver/step1"
          className="mt-8 rounded-btn bg-teal py-3 text-center text-sm font-semibold text-white"
        >
          Create my profile
        </Link>
        <Link href="/" className="mt-4 text-center text-sm text-purple underline">
          Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-neutral-light px-4 py-8 pb-24">
      <h1 className="text-[22px] font-semibold text-neutral-dark">My profile</h1>
      <p className="mt-1 text-sm text-neutral-mid">Your shareable expression profile</p>
      <div className="mt-6">
        <ExpressionProfileCard profile={receiver.profile} form={receiver.form} />
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <Link
          href="/receiver/step1"
          className="w-full rounded-btn border border-teal py-3 text-center text-sm font-semibold text-teal"
        >
          Update profile
        </Link>
        {slug ? (
          <Link
            href={`/profile/${slug}`}
            className="w-full rounded-btn bg-teal py-3 text-center text-sm font-semibold text-white"
          >
            Open public link
          </Link>
        ) : null}
      </div>
    </div>
  );
}
