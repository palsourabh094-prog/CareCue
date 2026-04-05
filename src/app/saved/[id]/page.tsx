"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { GiverBriefView } from "@/components/GiverBriefView";
import { formatBriefForCopy } from "@/lib/briefLinks";
import { getGiverSessions } from "@/lib/storage";

export default function SavedBriefPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const session = useMemo(
    () => getGiverSessions().find((s) => s.id === id),
    [id]
  );

  if (!session) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-neutral-light px-6">
        <p className="text-neutral-mid">Brief not found.</p>
        <Link href="/saved" className="mt-4 text-purple underline">
          Back to saved
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-neutral-light pt-4">
      <div className="px-4 pb-4">
        <Link href="/saved" className="text-sm text-purple">
          ← Saved
        </Link>
      </div>
      <GiverBriefView
        brief={session.brief}
        context={session.context}
        onCopy={() => {
          void navigator.clipboard.writeText(formatBriefForCopy(session.brief));
        }}
        onWhatsApp={() => {
          const text = encodeURIComponent(
            `CareCue gift direction\n\n${formatBriefForCopy(session.brief)}`
          );
          window.open(`https://wa.me/?text=${text}`, "_blank");
        }}
        onNewSession={() => {
          window.location.href = "/";
        }}
      />
    </div>
  );
}
