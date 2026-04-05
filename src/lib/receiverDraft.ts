import type { ReceiverForm } from "./types";

const KEY = "carecue_receiver_draft";

const defaultForm: ReceiverForm = {
  values: [],
  avoid: [],
  goal: "",
  specificNeed: "",
  firstName: "",
  groupGoal: "",
  groupAmount: "",
  shareMethods: [],
  skipGroup: false,
};

export function loadReceiverDraft(): ReceiverForm {
  if (typeof window === "undefined") return { ...defaultForm };
  try {
    const r = sessionStorage.getItem(KEY);
    return r ? { ...defaultForm, ...JSON.parse(r) } : { ...defaultForm };
  } catch {
    return { ...defaultForm };
  }
}

export function saveReceiverDraft(f: Partial<ReceiverForm>): ReceiverForm {
  const cur = loadReceiverDraft();
  const next = { ...cur, ...f };
  sessionStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function clearReceiverDraft(): void {
  sessionStorage.removeItem(KEY);
}

export function slugUsername(first: string): string {
  const base = first
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  return (base || "profile") + "-" + suffix;
}
