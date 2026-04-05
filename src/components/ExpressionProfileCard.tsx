"use client";

import { forwardRef } from "react";
import type { ExpressionProfile, ReceiverForm } from "@/lib/types";

type Props = {
  profile: ExpressionProfile;
  form: ReceiverForm;
  readOnly?: boolean;
  id?: string;
};

export const ExpressionProfileCard = forwardRef<HTMLElement, Props>(
  function ExpressionProfileCard({ profile, form, readOnly: _ro, id }, ref) {
    const showGroup =
      !form.skipGroup &&
      form.groupGoal?.trim() &&
      form.groupAmount?.trim();

    return (
      <article
        ref={ref}
        id={id}
        className="rounded-modal border-l-4 border-l-teal bg-white p-7 shadow-elevated"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-teal px-2.5 py-1 text-[11px] font-medium text-white">
            Expression profile
          </span>
          <span className="text-[11px] text-teal">
            Shared by {form.firstName?.trim() || "you"}
          </span>
        </div>

        <p className="mt-6 text-lg font-semibold leading-snug text-teal-dark">
          {profile.headline}
        </p>

        <hr className="my-4 border-teal/15" />

        <section>
          <p className="text-[10px] font-medium uppercase tracking-wide text-teal">
            What I value in gifts
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#085041]">
            {profile.values}
          </p>
        </section>

        <section className="mt-5">
          <p className="text-[10px] font-medium uppercase tracking-wide text-teal">
            What would be meaningful
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#085041]">
            {profile.direction}
          </p>
        </section>

        <section className="mt-5">
          <p className="text-[10px] font-medium uppercase tracking-wide text-teal">
            Please avoid
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#085041]/85">
            {profile.avoid}
          </p>
        </section>

        <section className="mt-5">
          <p className="text-[10px] font-medium uppercase tracking-wide text-teal">
            My current chapter — how you can contribute
          </p>
          <div className="mt-2 rounded-btn bg-teal-light p-3.5 text-sm leading-relaxed text-[#0F6E56]">
            {profile.goal}
          </div>
        </section>

        {showGroup && (
          <section className="mt-5 rounded-btn bg-teal p-4 text-white">
            <p className="text-[10px] font-medium uppercase tracking-wide text-white/70">
              Group gifting goal
            </p>
            <p className="mt-1 text-md font-semibold">{form.groupGoal}</p>
            <p className="mt-1 text-sm">
              Target ₹{Number(form.groupAmount.replace(/,/g, "") || 0).toLocaleString("en-IN")}
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div className="h-full w-[35%] rounded-full bg-white/90" />
            </div>
            <p className="mt-2 text-xs text-white/80">
              Mock preview: ₹2,000 of ₹
              {Number(form.groupAmount.replace(/,/g, "") || 0).toLocaleString("en-IN")}{" "}
              goal
            </p>
          </section>
        )}

        <div className="mt-6 rounded-btn bg-teal p-4">
          <p className="text-[10px] font-medium uppercase tracking-wide text-white/60">
            The feeling I want from a gift
          </p>
          <p className="mt-2 text-sm italic leading-relaxed text-white">
            &ldquo;{profile.feeling}&rdquo;
          </p>
        </div>

        <p className="sr-only">CareCue expression profile — not for commerce</p>
      </article>
    );
  }
);
