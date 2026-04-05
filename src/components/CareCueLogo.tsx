"use client";

export function CareCueLogo({
  size = "lg",
  className = "",
}: {
  size?: "sm" | "lg";
  className?: string;
}) {
  const isLg = size === "lg";
  return (
    <span
      className={`font-semibold text-neutral-dark ${isLg ? "text-3xl" : "text-base"} ${className}`}
    >
      <span className="text-purple">C</span>
      are<span className="text-purple">C</span>
      ue
    </span>
  );
}
