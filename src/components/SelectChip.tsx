"use client";

type Props = {
  children: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  variant?: "purple" | "teal" | "quick";
};

export function SelectChip({
  children,
  selected,
  onClick,
  disabled,
  variant = "purple",
}: Props) {
  const base =
    "inline-flex items-center justify-center rounded-full border px-[14px] py-2 text-sm text-neutral-mid transition duration-150 select-none active:scale-[0.98]";
  const purpleSel =
    "border-[1.5px] border-purple bg-purple-light text-purple font-medium";
  const purpleDef = "border border-black/[0.12] bg-white text-neutral-mid";
  const tealSel =
    "border-[1.5px] border-teal bg-teal-light text-teal font-medium";
  const tealDef = "border border-black/[0.12] bg-white text-neutral-mid";
  const quick =
    "border border-[#AFA9EC] bg-purple-light text-purple text-xs py-[7px] px-[13px]";

  let cls = base;
  if (variant === "quick") cls += ` ${quick}`;
  else if (variant === "teal") cls += selected ? ` ${tealSel}` : ` ${tealDef}`;
  else cls += selected ? ` ${purpleSel}` : ` ${purpleDef}`;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`${cls} ${disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:opacity-95"} motion-safe:active:scale-[0.97]`}
    >
      {children}
    </button>
  );
}
