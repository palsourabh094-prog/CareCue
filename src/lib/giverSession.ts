import type { GiverContext, ChatMessage, GiftBrief } from "./types";

const CTX = "carecue_giver_context";
const CHAT = "carecue_giver_chat";
const BRIEF = "carecue_giver_brief";
const PRE = "carecue_prefill_receiver";

export function loadGiverContext(): GiverContext {
  if (typeof window === "undefined") return {};
  try {
    const r = sessionStorage.getItem(CTX);
    return r ? JSON.parse(r) : {};
  } catch {
    return {};
  }
}

export function saveGiverContext(c: GiverContext): void {
  sessionStorage.setItem(CTX, JSON.stringify(c));
}

export function loadGiverChat(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const r = sessionStorage.getItem(CHAT);
    return r ? JSON.parse(r) : [];
  } catch {
    return [];
  }
}

export function saveGiverChat(m: ChatMessage[]): void {
  sessionStorage.setItem(CHAT, JSON.stringify(m));
}

export function saveGiverBrief(b: GiftBrief): void {
  sessionStorage.setItem(BRIEF, JSON.stringify(b));
}

export function loadGiverBrief(): GiftBrief | null {
  if (typeof window === "undefined") return null;
  try {
    const r = sessionStorage.getItem(BRIEF);
    return r ? JSON.parse(r) : null;
  } catch {
    return null;
  }
}

export function setPrefillReceiver(profile: unknown): void {
  sessionStorage.setItem(PRE, JSON.stringify(profile));
}

export function getPrefillReceiver(): unknown | null {
  if (typeof window === "undefined") return null;
  try {
    const r = sessionStorage.getItem(PRE);
    return r ? JSON.parse(r) : null;
  } catch {
    return null;
  }
}

export function clearPrefillReceiver(): void {
  sessionStorage.removeItem(PRE);
}

const BOOT = "carecue_giver_chat_booted";

export function markChatBooted(): void {
  sessionStorage.setItem(BOOT, "1");
}

export function wasChatBooted(): boolean {
  return sessionStorage.getItem(BOOT) === "1";
}

export function clearChatBoot(): void {
  sessionStorage.removeItem(BOOT);
}
