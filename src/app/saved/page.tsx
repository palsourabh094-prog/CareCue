"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CareCueLogo } from "@/components/CareCueLogo";
import { ExpressionProfileCard } from "@/components/ExpressionProfileCard";
import {
  getGiverSessions,
  getLastProfileSlug,
  getReceiverStore,
} from "@/lib/storage";

export default function SavedPage() {
  const router = useRouter();
  const sessions = useMemo(() => getGiverSessions(), []);
  const receiver = useMemo(() => getReceiverStore(), []);
  const lastSlug = useMemo(() => getLastProfileSlug(), []);
  const [fabOpen, setFabOpen] = useState(false);

  const hasProfile = Boolean(receiver.profile && receiver.form);

  return (
    <div className="min-h-dvh bg-neutral-light pb-28 pt-6">
      <div className="px-4">
        <h1 className="text-[22px] font-semibold text-neutral-dark">My CareCue</h1>
        <p className="mt-1 text-sm text-neutral-mid">
          Your past sessions and saved profiles
        </p>
      </div>

      <section className="mt-8 px-4">
        <h2 className="text-sm font-medium text-neutral-dark">People I&apos;ve gifted for</h2>
        {sessions.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-purple/25 bg-purple-light/40 px-6 py-10 text-center">
            <div className="mx-auto mb-4 h-16 w-24 rounded-2xl bg-purple/15" />
            <p className="text-sm font-medium text-neutral-dark">
              Your gift directions will live here
            </p>
            <p className="mt-2 text-xs text-neutral-mid leading-relaxed">
              Start your first CareCue session to see your history
            </p>
            <Link
              href="/giver/context"
              className="mt-4 inline-block text-sm font-semibold text-purple"
            >
              Start a session →
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {sessions.map((s) => (
              <Link
                key={s.id}
                href={`/saved/${s.id}`}
                className="flex h-[100px] w-[80px] shrink-0 flex-col items-center rounded-xl border border-black/[0.06] bg-white p-2 shadow-card transition duration-150 hover:border-purple/30"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-light text-sm font-semibold text-purple">
                  {(s.recipientName || "G")[0]}
                </div>
                <span className="mt-2 w-full truncate text-center text-xs font-medium text-neutral-dark">
                  {s.recipientName || "Gift"}
                </span>
                {s.occasion && (
                  <span className="mt-1 max-w-full truncate rounded-full bg-neutral-light px-1.5 py-0.5 text-[9px] text-neutral-mid">
                    {s.occasion}
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 px-4">
        <h2 className="text-sm font-medium text-neutral-dark">Recent gift directions</h2>
        <div className="mt-3 flex flex-col gap-3">
          {sessions.slice(0, 8).map((s) => (
            <div
              key={`list-${s.id}`}
              className="rounded-card border border-black/[0.08] bg-white p-4 shadow-card"
            >
              <p className="line-clamp-2 text-sm text-neutral-dark leading-relaxed">
                {s.brief.direction}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-neutral-mid">
                <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                {s.occasion && (
                  <span className="rounded-full bg-purple-light px-2 py-0.5 text-purple">
                    {s.occasion}
                  </span>
                )}
              </div>
              <Link
                href={`/saved/${s.id}`}
                className="mt-2 inline-block text-xs font-semibold text-purple"
              >
                View full brief →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 px-4">
        <h2 className="text-sm font-medium text-neutral-dark">My expression profile</h2>
        {hasProfile && receiver.profile && receiver.form ? (
          <div className="mt-3 space-y-3">
            <div className="scale-95 origin-top">
              <ExpressionProfileCard profile={receiver.profile} form={receiver.form} />
            </div>
            <div className="flex gap-2">
              <Link
                href="/receiver/step1"
                className="flex-1 rounded-btn border border-teal py-2.5 text-center text-sm font-semibold text-teal"
              >
                Update
              </Link>
              {lastSlug ? (
                <Link
                  href={`/profile/${lastSlug}`}
                  className="flex-1 rounded-btn bg-teal py-2.5 text-center text-sm font-semibold text-white"
                >
                  Share
                </Link>
              ) : (
                <span className="flex-1 rounded-btn bg-teal/40 py-2.5 text-center text-sm text-white">
                  Share
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-card border border-teal/20 bg-teal-light/50 p-6">
            <p className="text-sm font-medium text-teal-dark">
              Help the people who care about you
            </p>
            <p className="mt-2 text-xs text-neutral-mid leading-relaxed">
              Create your expression profile so others know what would actually
              mean something to you.
            </p>
            <Link
              href="/receiver/step1"
              className="mt-4 inline-block text-sm font-semibold text-teal"
            >
              Create my profile →
            </Link>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={() => setFabOpen(true)}
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-purple text-2xl font-light text-white shadow-elevated transition duration-150 hover:brightness-95 active:scale-[0.96]"
        aria-label="New"
      >
        +
      </button>

      {fabOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/30 p-4">
          <button
            type="button"
            className="flex-1"
            aria-label="Close"
            onClick={() => setFabOpen(false)}
          />
          <div className="rounded-modal bg-white p-4 shadow-elevated">
            <p className="mb-3 text-center text-xs text-neutral-mid">Start something new</p>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                router.push("/giver/context");
              }}
              className="w-full rounded-btn bg-purple py-3 text-sm font-semibold text-white"
            >
              New gift session
            </button>
            <button
              type="button"
              onClick={() => {
                setFabOpen(false);
                router.push("/receiver/step1");
              }}
              className="mt-2 w-full rounded-btn bg-teal py-3 text-sm font-semibold text-white"
            >
              Update my profile
            </button>
            <button
              type="button"
              onClick={() => setFabOpen(false)}
              className="mt-3 w-full py-2 text-sm text-neutral-mid"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="mt-12 flex justify-center opacity-40">
        <CareCueLogo size="sm" />
      </div>
    </div>
  );
}
